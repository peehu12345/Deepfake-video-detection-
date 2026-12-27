import io
import logging
import os
import random
import tempfile
import threading
from typing import Optional, Tuple

import cv2
import librosa
import numpy as np
from PIL import Image, ImageEnhance, ImageOps

logger = logging.getLogger(__name__)
IMAGE_PREPROCESS_MODE = os.getenv("IMAGE_PREPROCESS_MODE", "inception").strip().lower()
_BACKEND_APP_DIR = os.path.dirname(os.path.abspath(__file__))
_YUNET_PATH = os.path.join(_BACKEND_APP_DIR, "assets", "face_detection_yunet_2023mar.onnx")
_face_detector = None
_face_lock = threading.Lock()


def _get_face_detector():
    """Lazy-load bundled OpenCV YuNet face detector (CPU, ~230 KB)."""
    global _face_detector
    if _face_detector is not None:
        return _face_detector
    if not os.path.exists(_YUNET_PATH):
        logger.warning("YuNet face detector missing at %s; face cropping disabled.", _YUNET_PATH)
        return None
    try:
        _face_detector = cv2.FaceDetectorYN.create(_YUNET_PATH, "", (320, 320), 0.45, 0.3, 10)
    except Exception as e:
        logger.warning("Failed to initialize YuNet face detector: %s", e)
        _face_detector = None
    return _face_detector


def crop_primary_face(
    image_bytes: bytes, padding_ratio: float = 0.35
) -> Tuple[Image.Image, Optional[Image.Image], bool]:
    """Decode RGB image and return (full_pil, padded_square_face_crop_or_none, face_detected)."""
    full_pil = ImageOps.exif_transpose(Image.open(io.BytesIO(image_bytes))).convert("RGB")
    detector = _get_face_detector()
    if detector is None:
        return full_pil, None, False

    rgb = np.array(full_pil)
    bgr = cv2.cvtColor(rgb, cv2.COLOR_RGB2BGR)
    h, w = bgr.shape[:2]
    if h < 32 or w < 32:
        return full_pil, None, False

    try:
        with _face_lock:
            detector.setInputSize((w, h))
            _, faces = detector.detect(bgr)
    except Exception as e:
        logger.debug("Face detection skipped on frame (%dx%d): %s", w, h, e)
        return full_pil, None, False

    if faces is None or len(faces) == 0:
        return full_pil, None, False

    # Select largest prominent face above threshold
    best_face = max(faces, key=lambda f: float(f[2]) * float(f[3]))
    x, y, fw, fh = [int(v) for v in best_face[:4]]
    if fw < 16 or fh < 16:
        return full_pil, None, False

    pad = int(max(fw, fh) * padding_ratio)
    cx, cy = x + fw // 2, y + fh // 2
    half = max(fw, fh) // 2 + pad
    x1, y1 = max(0, cx - half), max(0, cy - half)
    x2, y2 = min(w, cx + half), min(h, cy + half)
    if x2 - x1 < 16 or y2 - y1 < 16:
        return full_pil, None, False

    crop_pil = Image.fromarray(rgb[y1:y2, x1:x2])
    return full_pil, crop_pil, True


def _normalize_image_array(img_array: np.ndarray) -> np.ndarray:
    img_array = img_array.astype(np.float32)
    if IMAGE_PREPROCESS_MODE == "rescale":
        return img_array / 255.0
    # Matches keras.applications.inception_v3.preprocess_input (mode="tf") without eager TF import
    return (img_array / 127.5) - 1.0


def preprocess_image(image_bytes: bytes, target_size=(224, 224), augment: bool = False):
    img = Image.open(io.BytesIO(image_bytes)).convert("RGB")
    if augment:
        if random.random() > 0.5:
            img = ImageOps.mirror(img)
        angle = random.uniform(-15, 15)
        img = img.rotate(angle)
        img = ImageEnhance.Brightness(img).enhance(random.uniform(0.8, 1.2))
        img = ImageEnhance.Contrast(img).enhance(random.uniform(0.8, 1.2))
    img = img.resize(target_size)
    img_array = _normalize_image_array(np.array(img))
    return np.expand_dims(img_array, axis=0)


def preprocess_audio(audio_bytes: bytes, sr: int = 16000, augment: bool = False):
    y, sr = librosa.load(io.BytesIO(audio_bytes), sr=sr)
    if augment and len(y) > 0:
        noise = np.random.normal(0, 0.005, y.shape)
        y = y + noise
        shift = int(random.uniform(-0.1, 0.1) * len(y))
        y = np.roll(y, shift)
        n_steps = random.uniform(-1, 1)
        y = librosa.effects.pitch_shift(y=y, sr=sr, n_steps=n_steps)

    n_mels = 128
    n_fft = 2048
    hop_length = 512
    mel_spec = librosa.feature.melspectrogram(
        y=y, sr=sr, n_mels=n_mels, n_fft=n_fft, hop_length=hop_length
    )
    mel_spec_db = librosa.power_to_db(mel_spec, ref=np.max)
    mel_spec_norm = (mel_spec_db - mel_spec_db.min()) / (
        mel_spec_db.max() - mel_spec_db.min() + 1e-8
    )

    target_time_frames = 128
    if mel_spec_norm.shape[1] < target_time_frames:
        pad_width = target_time_frames - mel_spec_norm.shape[1]
        mel_spec_norm = np.pad(mel_spec_norm, ((0, 0), (0, pad_width)), mode="constant")
    elif mel_spec_norm.shape[1] > target_time_frames:
        mel_spec_norm = mel_spec_norm[:, :target_time_frames]

    mel_spec_norm = np.expand_dims(mel_spec_norm, axis=-1)
    return np.expand_dims(mel_spec_norm, axis=0)


def preprocess_video(
    video_bytes: bytes, frame_skip: int = 10, target_size=(224, 224), augment: bool = False
):
    tmp_path = None
    try:
        with tempfile.NamedTemporaryFile(delete=False, suffix=".mp4") as tmp:
            tmp.write(video_bytes)
            tmp_path = tmp.name

        cap = cv2.VideoCapture(tmp_path)
        frames = []
        count = 0
        try:
            while True:
                ret, frame = cap.read()
                if not ret:
                    break
                if count % frame_skip == 0:
                    frame = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
                    img = cv2.resize(frame, target_size).astype(np.float32)
                    if augment:
                        if random.random() > 0.5:
                            img = np.fliplr(img)
                        factor = random.uniform(0.8, 1.2)
                        img = np.clip(img * factor, 0, 255)
                    img = _normalize_image_array(img)
                    frames.append(img)
                count += 1
        finally:
            cap.release()
        return np.array(frames)
    finally:
        if tmp_path and os.path.exists(tmp_path):
            try:
                os.unlink(tmp_path)
            except Exception:
                pass
