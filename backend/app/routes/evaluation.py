import io
import numpy as np
import soundfile as sf
from fastapi import APIRouter, Depends
from PIL import Image

from ..auth import verify_token
from ..models import audio_models, image_models, is_simulation_models
from ..preprocess import preprocess_audio, preprocess_image

router = APIRouter()


@router.get("/check_accuracy", tags=["Evaluation"])
def check_accuracy(current_user: dict = Depends(verify_token)):
    """Run synthetic sanity-check evaluation across currently loaded models."""
    results = {}
    all_accuracies = []

    X_images, y_images = [], []
    for i in range(1, 5):
        img_array = np.random.randint(0, 256, (224, 224, 3), dtype=np.uint8)
        buf = io.BytesIO()
        Image.fromarray(img_array).save(buf, format="JPEG")
        X_images.append(preprocess_image(buf.getvalue(), augment=False))
        y_images.append(i % 2)

    if X_images and image_models:
        X_images_arr = np.vstack(X_images)
        y_images_arr = np.array(y_images)
        for name, model in image_models.items():
            y_pred = model.predict(X_images_arr, verbose=0)
            y_pred_labels = np.argmax(y_pred, axis=1) if y_pred.shape[1] > 1 else (y_pred.ravel() > 0.5).astype(int)
            acc = float(np.mean(y_pred_labels == y_images_arr))
            results[name] = acc
            all_accuracies.append(acc)

    X_audio, y_audio = [], []
    for i in range(1, 5):
        y = np.random.uniform(-1, 1, 16000).astype(np.float32)
        audio_bytes = io.BytesIO()
        sf.write(audio_bytes, y, samplerate=16000, format="WAV")
        X_audio.append(preprocess_audio(audio_bytes.getvalue(), augment=False))
        y_audio.append(i % 2)

    if X_audio and audio_models:
        X_audio_arr = np.vstack(X_audio)
        y_audio_arr = np.array(y_audio)
        for name, model in audio_models.items():
            y_pred = model.predict(X_audio_arr, verbose=0)
            y_pred_labels = np.argmax(y_pred, axis=1) if y_pred.shape[1] > 1 else (y_pred.ravel() > 0.5).astype(int)
            acc = float(np.mean(y_pred_labels == y_audio_arr))
            results[name] = acc
            all_accuracies.append(acc)

    mean_accuracy_percent = float(np.mean(all_accuracies)) * 100 if all_accuracies else 0.0
    return {
        "accuracy": results,
        "mean_accuracy_percent": mean_accuracy_percent,
        "is_simulation": is_simulation_models(image_models) or is_simulation_models(audio_models),
        "note": "Sanity check on synthetic data; evaluate trained models on real held-out datasets before production sign-off.",
    }
