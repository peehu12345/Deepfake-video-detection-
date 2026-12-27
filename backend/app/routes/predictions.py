import io
import logging
import os
import shutil
import subprocess
import tempfile
import uuid
from typing import Dict, List

import cv2
import librosa
import numpy as np
from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from PIL import Image

from ..auth import verify_token
from ..database import create_scan_record, delete_scan_by_id, delete_user_scans, get_user_scans
from ..models import audio_models, image_models, is_simulation_models
from ..preprocess import crop_primary_face, preprocess_image, preprocess_video

router = APIRouter()
logger = logging.getLogger(__name__)
logging.basicConfig(level=logging.INFO)

IMAGE_FAKE_THRESHOLD = float(os.getenv("IMAGE_FAKE_THRESHOLD", "0.50"))
VIDEO_FAKE_THRESHOLD = float(os.getenv("VIDEO_FAKE_THRESHOLD", "0.50"))
AUDIO_FAKE_THRESHOLD = float(os.getenv("AUDIO_FAKE_THRESHOLD", "0.25"))
COMBINED_FAKE_THRESHOLD = float(os.getenv("COMBINED_FAKE_THRESHOLD", "0.50"))


def _score_image_bytes(image_bytes: bytes) -> tuple[float, bool]:
    """Run face-cropped ViT forensic scoring across active image models."""
    full_pil, crop_pil, face_detected = crop_primary_face(image_bytes)
    legacy_tensor = None
    scores: List[float] = []

    for name, model in image_models.items():
        try:
            if hasattr(model, "predict_pil"):
                raw = model.predict_pil(full_pil, crop_pil)
            else:
                if legacy_tensor is None:
                    legacy_tensor = preprocess_image(image_bytes, augment=False)
                raw = model.predict(legacy_tensor, verbose=0)
            scores.append(_extract_fake_prob_from_model_output(raw))
        except Exception as e:
            logger.exception("Model %s failed on image bytes: %s", name, e)

    if not scores:
        raise RuntimeError("All image models failed to predict")

    # Ensemble CVPR photorealistic deepfake detector + synthetic CGI art guard
    if "community_forensics_vit" in image_models and len(scores) > 1:
        return float(max(scores)), face_detected
    return float(np.mean(scores)), face_detected
MAX_UPLOAD_MB = int(os.getenv("MAX_UPLOAD_MB", "100"))
MAX_UPLOAD_BYTES = MAX_UPLOAD_MB * 1024 * 1024

_IMAGE_EXTS = {".jpg", ".jpeg", ".png", ".webp", ".bmp"}
_VIDEO_EXTS = {".mp4", ".mov", ".avi", ".mkv", ".webm"}
_AUDIO_EXTS = {".wav", ".mp3", ".ogg", ".flac", ".m4a", ".aac"}


def _ensure_models_exist(models: Dict[str, object]) -> bool:
    return bool(models)


def _validate_upload_size(contents: bytes) -> None:
    if not contents:
        raise HTTPException(status_code=400, detail="Uploaded file is empty")
    if len(contents) > MAX_UPLOAD_BYTES:
        raise HTTPException(
            status_code=413,
            detail=f"File too large. Maximum allowed size is {MAX_UPLOAD_MB} MB.",
        )


def _is_valid_media_type(file: UploadFile, prefix: str, allowed_exts: set[str]) -> bool:
    ctype = (file.content_type or "").lower()
    if ctype.startswith(prefix):
        return True
    ext = os.path.splitext(file.filename or "")[1].lower()
    return ext in allowed_exts


def _extract_fake_prob_from_model_output(pred) -> float:
    """
    Accept various model output shapes and return a single fake-probability in [0,1].
    Handles:
      - softmax 2-class: [p_real, p_fake] -> take index 1 (p_fake)
      - sigmoid single-output: [p_fake] or [[p_fake]]
    """
    arr = np.array(pred)
    if arr.ndim == 1 and arr.size == 2:
        return float(arr[1])
    if arr.ndim == 2 and arr.shape[1] == 2:
        return float(arr[0, 1])
    if arr.ndim == 1 and arr.size == 1:
        return float(arr[0])
    if arr.ndim == 2 and arr.shape[1] == 1:
        return float(arr[0, 0])
    try:
        if arr.ndim >= 1:
            if arr.ndim == 2:
                return float(arr[0, 1])
            return float(arr[1])
    except Exception:
        pass
    return 0.0


def _prepare_audio_input_for_model(model, y, sr=16000, max_duration=None, model_name=None):
    if max_duration is not None:
        y = y[: int(sr * max_duration)]

    try:
        parsed_expected = model.input_shape[1:]
    except Exception:
        parsed_expected = (128, 128, 1)

    def _normalize_spec(spec):
        spec = spec.astype(np.float32)
        spec -= spec.min()
        denom = spec.max() + 1e-9
        if denom != 0:
            spec /= denom
        return spec

    if len(parsed_expected) == 1 or (model_name and "mfcc" in model_name.lower()):
        n_mfcc = (
            parsed_expected[0]
            if parsed_expected and parsed_expected[0] is not None and parsed_expected[0] > 0
            else 40
        )
        mfcc = librosa.feature.mfcc(y=y, sr=sr, n_mfcc=n_mfcc)
        mfcc = np.mean(mfcc.T, axis=0).astype(np.float32)
        return np.expand_dims(mfcc, axis=0)

    if len(parsed_expected) == 3:
        h, w, c = [int(dim) if dim is not None else 128 for dim in parsed_expected]
    elif len(parsed_expected) == 2:
        h, w = [int(dim) if dim is not None else 128 for dim in parsed_expected]
        c = 1
    else:
        h, w, c = 128, 128, 1

    mel_spec = librosa.feature.melspectrogram(y=y, sr=sr, n_mels=h)
    mel_db = librosa.power_to_db(mel_spec, ref=np.max)
    mel_norm = _normalize_spec(mel_db)

    if mel_norm.shape[1] < 1:
        mel_norm = np.zeros((h, w), dtype=np.float32)

    mel_resized = cv2.resize(mel_norm, (w, h), interpolation=cv2.INTER_AREA)

    if c == 1:
        arr = mel_resized[..., np.newaxis]
    else:
        arr = np.stack([mel_resized] * c, axis=-1)

    arr = arr.astype(np.float32)
    return np.expand_dims(arr, axis=0)


def _predict_audio_segments(y: np.ndarray, sr: int = 16000) -> List[float]:
    segment_length = sr
    min_segment_length = int(sr * 0.5)
    segment_fake_probs: List[float] = []

    for start in range(0, len(y), segment_length):
        end = start + segment_length
        seg_y = y[start:end].copy()
        if len(seg_y) < min_segment_length:
            continue

        if len(seg_y) < segment_length:
            seg_y = np.pad(seg_y, (0, segment_length - len(seg_y)), mode="constant")

        seg_probs = []
        for name, model in audio_models.items():
            try:
                model_input = _prepare_audio_input_for_model(
                    model, seg_y, sr=sr, model_name=name
                )
                raw = model.predict(model_input, verbose=0)
                fake_p = _extract_fake_prob_from_model_output(raw)
                seg_probs.append(fake_p)
            except Exception as e:
                logger.exception("Audio segment model %s failed: %s", name, e)

        if seg_probs:
            segment_fake_probs.append(float(np.mean(seg_probs)))

    return segment_fake_probs


@router.post("/api/audio-upload/", tags=["Predictions"])
async def predict_audio(
    file: UploadFile = File(...), current_user: dict = Depends(verify_token)
):
    if not _is_valid_media_type(file, "audio/", _AUDIO_EXTS):
        raise HTTPException(status_code=400, detail="File must be an audio file")

    if not _ensure_models_exist(audio_models):
        raise HTTPException(
            status_code=503,
            detail="Audio detection model (audio_classifier.h5) is not installed yet. Image and Video deepfake detection are active; upload audio_classifier.h5 to enable Audio scanning.",
        )

    contents = await file.read()
    _validate_upload_size(contents)

    sr = 16000
    tmp_path = None
    try:
        try:
            y, _ = librosa.load(io.BytesIO(contents), sr=sr, mono=True)
        except Exception:
            suffix = os.path.splitext(file.filename or "audio.wav")[1] or ".wav"
            with tempfile.NamedTemporaryFile(delete=False, suffix=suffix) as tmpf:
                tmpf.write(contents)
                tmp_path = tmpf.name
            y, _ = librosa.load(tmp_path, sr=sr, mono=True)
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Could not decode audio file: {e}")
    finally:
        if tmp_path and os.path.exists(tmp_path):
            try:
                os.unlink(tmp_path)
            except Exception:
                pass

    if len(y) == 0:
        raise HTTPException(status_code=400, detail="Empty audio file")

    segment_fake_probs = _predict_audio_segments(y, sr=sr)
    if not segment_fake_probs:
        raise HTTPException(
            status_code=400,
            detail="Audio is too short for analysis (minimum 0.5 seconds required).",
        )

    avg_fake_prob = float(np.mean(segment_fake_probs))
    fake_threshold = AUDIO_FAKE_THRESHOLD
    overall_pred_label = "fake" if avg_fake_prob > fake_threshold else "real"

    results = []
    for i, seg_fake_p in enumerate(segment_fake_probs):
        s_label = "fake" if seg_fake_p > fake_threshold else "real"
        s_conf = seg_fake_p if s_label == "fake" else 1.0 - seg_fake_p
        results.append(
            {
                "segment_index": i,
                "prediction": s_label,
                "fake_prob": float(seg_fake_p),
                "confidence": float(s_conf),
            }
        )

    avg_confidence = float(np.mean([r["confidence"] for r in results]))
    is_sim = is_simulation_models(audio_models)

    scan_id = create_scan_record(
        user_id=current_user["id"],
        media_type="audio",
        filename=file.filename or "audio.wav",
        overall_prediction=overall_pred_label,
        average_confidence=avg_confidence,
        combined_fake_prob=avg_fake_prob,
        is_simulation=is_sim,
        details={"segments": len(results)},
    )

    return {
        "scan_id": scan_id,
        "results": results,
        "average_confidence": avg_confidence,
        "combined_fake_prob": avg_fake_prob,
        "overall_prediction": overall_pred_label,
        "is_simulation": is_sim,
    }


@router.post("/api/upload-image/", tags=["Predictions"])
async def upload_image(
    file: UploadFile = File(...), current_user: dict = Depends(verify_token)
):
    if not _is_valid_media_type(file, "image/", _IMAGE_EXTS):
        raise HTTPException(status_code=400, detail="File must be an image")

    if not _ensure_models_exist(image_models):
        raise HTTPException(
            status_code=503,
            detail="Image detection models are not installed on the server.",
        )

    contents = await file.read()
    _validate_upload_size(contents)

    try:
        image = Image.open(io.BytesIO(contents)).convert("RGB")
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid image file")

    try:
        avg_fake_prob, face_detected = _score_image_bytes(contents)
    except Exception as e:
        logger.exception("Image scoring failed: %s", e)
        raise HTTPException(status_code=500, detail="All image models failed to predict")

    pred_label = "fake" if avg_fake_prob > IMAGE_FAKE_THRESHOLD else "real"
    confidence = avg_fake_prob if pred_label == "fake" else 1.0 - avg_fake_prob

    os.makedirs("media/images", exist_ok=True)
    filename = f"{uuid.uuid4()}.jpg"
    save_path = os.path.join("media/images", filename)
    try:
        image.save(save_path)
    except Exception as e:
        logger.warning("Failed to save uploaded image: %s", e)

    is_sim = is_simulation_models(image_models)
    scan_id = create_scan_record(
        user_id=current_user["id"],
        media_type="image",
        filename=file.filename or filename,
        overall_prediction=pred_label,
        average_confidence=confidence,
        combined_fake_prob=avg_fake_prob,
        is_simulation=is_sim,
        details={"stored_filename": filename},
    )

    return {
        "scan_id": scan_id,
        "results": [
            {
                "filename": filename,
                "prediction": pred_label,
                "fake_prob": avg_fake_prob,
                "confidence": confidence,
            }
        ],
        "video_fake_prob": None,
        "audio_fake_prob": None,
        "combined_fake_prob": avg_fake_prob,
        "average_confidence": confidence,
        "overall_prediction": pred_label,
        "is_simulation": is_sim,
    }


@router.post("/predict_video", tags=["Predictions"])
async def predict_video(
    file: UploadFile = File(...), current_user: dict = Depends(verify_token)
):
    if not _ensure_models_exist(image_models):
        raise HTTPException(
            status_code=503, detail="Image detection models are not installed."
        )
    contents = await file.read()
    _validate_upload_size(contents)
    frames = preprocess_video(contents, augment=False)
    results = {}
    for name, model in image_models.items():
        try:
            if frames.size == 0:
                results[name] = {"error": "No frames produced by preprocess_video"}
                continue
            preds = model.predict(frames, verbose=0)
            results[name] = np.mean(preds, axis=0).tolist()
        except Exception as e:
            logger.exception("Video model prediction failed for %s: %s", name, e)
            results[name] = {"error": str(e)}
    return {
        "video_predictions": results,
        "is_simulation": is_simulation_models(image_models),
    }


@router.post("/api/upload/", tags=["Predictions"])
async def upload_video(
    file: UploadFile = File(...), current_user: dict = Depends(verify_token)
):
    if not _is_valid_media_type(file, "video/", _VIDEO_EXTS):
        raise HTTPException(status_code=400, detail="File must be a video")

    if not _ensure_models_exist(image_models):
        raise HTTPException(
            status_code=503,
            detail="Video/Image detection models are not installed on the server.",
        )

    contents = await file.read()
    _validate_upload_size(contents)

    suffix = os.path.splitext(file.filename or "video.mp4")[1] or ".mp4"
    tmp_video = tempfile.NamedTemporaryFile(delete=False, suffix=suffix)
    try:
        tmp_video.write(contents)
        tmp_video.flush()
        tmp_path = tmp_video.name
    finally:
        tmp_video.close()

    cap = cv2.VideoCapture(tmp_path)
    if not cap.isOpened():
        if os.path.exists(tmp_path):
            os.unlink(tmp_path)
        raise HTTPException(status_code=400, detail="Invalid video file")

    total_frames = int(cap.get(cv2.CAP_PROP_FRAME_COUNT)) or 0
    results = []
    fake_probs: List[float] = []
    frame_count = 0
    target_frames = 9
    sample_every_n = max(1, total_frames // target_frames) if total_frames > 0 else 5

    os.makedirs("media/frames", exist_ok=True)

    try:
        while True:
            ret, frame = cap.read()
            if not ret or len(results) >= target_frames:
                break

            if frame_count % sample_every_n == 0:
                frame_rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
                frame_pil = Image.fromarray(frame_rgb)
                img_byte_arr = io.BytesIO()
                frame_pil.save(img_byte_arr, format="JPEG")
                img_bytes = img_byte_arr.getvalue()

                try:
                    avg_fake_p, _ = _score_image_bytes(img_bytes)
                except Exception as e:
                    logger.exception("Frame scoring failed at frame %d: %s", frame_count, e)
                    frame_count += 1
                    continue

                fake_probs.append(avg_fake_p)

                frame_fake_threshold = 0.50
                pred_label = "fake" if avg_fake_p > frame_fake_threshold else "real"
                confidence = avg_fake_p if pred_label == "fake" else 1.0 - avg_fake_p

                filename = f"{uuid.uuid4()}.jpg"
                save_path = os.path.join("media/frames", filename)
                try:
                    frame_pil.save(save_path)
                except Exception as e:
                    logger.exception("Failed to save frame to %s: %s", save_path, e)

                results.append(
                    {
                        "frame_index": frame_count,
                        "filename": filename,
                        "prediction": pred_label,
                        "fake_prob": avg_fake_p,
                        "confidence": float(confidence),
                    }
                )

            frame_count += 1
    finally:
        cap.release()

    if not results:
        if os.path.exists(tmp_path):
            os.unlink(tmp_path)
        raise HTTPException(
            status_code=400, detail="No frames could be extracted from the video"
        )

    mean_fake = float(np.mean(fake_probs)) if fake_probs else 0.0
    if fake_probs:
        top_k = max(1, min(3, len(fake_probs)))
        top_fake_mean = float(np.mean(sorted(fake_probs, reverse=True)[:top_k]))
        fake_frame_count = sum(1 for p in fake_probs if p > 0.50)
        # Preserve partial deepfakes instead of washing them out with intro/background frames
        if fake_frame_count >= 2 or (top_fake_mean > 0.72 and mean_fake > 0.25):
            avg_fake_prob = float(max(mean_fake, 0.70 * top_fake_mean + 0.30 * mean_fake))
        else:
            avg_fake_prob = mean_fake
    else:
        avg_fake_prob = 0.0

    audio_fake_prob = None
    audio_results = None
    audio_path = None
    real_audio_available = _ensure_models_exist(audio_models) and not is_simulation_models(audio_models)

    if real_audio_available and shutil.which("ffmpeg") is not None:
        audio_temp_wav = tempfile.NamedTemporaryFile(delete=False, suffix=".wav")
        audio_path = audio_temp_wav.name
        audio_temp_wav.close()

        try:
            ffmpeg_cmd = [
                "ffmpeg",
                "-y",
                "-i",
                tmp_path,
                "-vn",
                "-acodec",
                "pcm_s16le",
                "-ar",
                "16000",
                "-ac",
                "1",
                audio_path,
            ]
            subprocess.run(ffmpeg_cmd, check=True, capture_output=True)
            y, _ = librosa.load(audio_path, sr=16000, mono=True)
            if len(y) > 0:
                segment_fake_probs = _predict_audio_segments(y, sr=16000)
                if segment_fake_probs:
                    audio_fake_prob = float(np.mean(segment_fake_probs))
                    audio_results = []
                    for i, seg_fake_p in enumerate(segment_fake_probs):
                        s_label = "fake" if seg_fake_p > AUDIO_FAKE_THRESHOLD else "real"
                        s_conf = seg_fake_p if s_label == "fake" else 1.0 - seg_fake_p
                        audio_results.append(
                            {
                                "segment_index": i,
                                "prediction": s_label,
                                "fake_prob": float(seg_fake_p),
                                "confidence": float(s_conf),
                            }
                        )
        except subprocess.CalledProcessError:
            logger.info("Video has no audio track or ffmpeg could not extract audio; continuing video-only.")
        except Exception as e:
            logger.warning("Audio extraction/prediction skipped: %s", e)
        finally:
            if audio_path and os.path.exists(audio_path):
                try:
                    os.unlink(audio_path)
                except Exception:
                    pass
    elif shutil.which("ffmpeg") is None:
        logger.warning("ffmpeg binary not found; skipping audio track analysis for video.")

    if os.path.exists(tmp_path):
        try:
            os.unlink(tmp_path)
        except Exception:
            pass

    if audio_fake_prob is None:
        overall_fake_prob = avg_fake_prob
    else:
        overall_fake_prob = float((avg_fake_prob + audio_fake_prob) / 2.0)

    overall_prediction = (
        "fake" if overall_fake_prob > COMBINED_FAKE_THRESHOLD else "real"
    )
    avg_confidence = float(
        overall_fake_prob if overall_prediction == "fake" else 1.0 - overall_fake_prob
    )
    is_sim = is_simulation_models(image_models) or (
        audio_fake_prob is not None and is_simulation_models(audio_models)
    )

    scan_id = create_scan_record(
        user_id=current_user["id"],
        media_type="video",
        filename=file.filename or "video.mp4",
        overall_prediction=overall_prediction,
        average_confidence=avg_confidence,
        combined_fake_prob=overall_fake_prob,
        is_simulation=is_sim,
        details={
            "frames_analyzed": len(results),
            "audio_segments": len(audio_results) if audio_results else 0,
            "frame_filenames": [r["filename"] for r in results],
        },
    )

    return {
        "scan_id": scan_id,
        "results": results,
        "audio_results": audio_results,
        "video_fake_prob": avg_fake_prob,
        "audio_fake_prob": audio_fake_prob,
        "combined_fake_prob": overall_fake_prob,
        "average_confidence": avg_confidence,
        "overall_prediction": overall_prediction,
        "is_simulation": is_sim,
    }


@router.get("/api/results/", tags=["Predictions"])
async def get_results(current_user: dict = Depends(verify_token)):
    scans = get_user_scans(current_user["id"])
    return {
        "scans": scans,
        "count": len(scans),
    }


@router.delete("/api/results/", tags=["Predictions"])
async def clear_results(current_user: dict = Depends(verify_token)):
    deleted = delete_user_scans(current_user["id"])
    return {"deleted": deleted}


@router.delete("/api/results/{scan_id}", tags=["Predictions"])
async def delete_single_result(
    scan_id: str, current_user: dict = Depends(verify_token)
):
    ok = delete_scan_by_id(current_user["id"], scan_id)
    if not ok:
        raise HTTPException(status_code=404, detail="Scan record not found")
    return {"deleted": True, "scan_id": scan_id}
