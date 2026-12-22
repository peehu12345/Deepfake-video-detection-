import io
import os
import random
import tempfile

import cv2
import librosa
import numpy as np
from PIL import Image, ImageEnhance, ImageOps

IMAGE_PREPROCESS_MODE = os.getenv("IMAGE_PREPROCESS_MODE", "inception").strip().lower()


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
