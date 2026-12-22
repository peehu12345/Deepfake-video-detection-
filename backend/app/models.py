import logging
import os
import urllib.request
import warnings
from typing import Dict, Optional

os.environ["TF_ENABLE_ONEDNN_OPTS"] = "0"
os.environ["TF_CPP_MIN_LOG_LEVEL"] = "2"

import numpy as np

logger = logging.getLogger(__name__)

BACKEND_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DEFAULT_MODELS_DIR = os.path.join(BACKEND_ROOT, "models")
MODELS_DIR = os.getenv("MODELS_DIR", DEFAULT_MODELS_DIR)
ALLOW_SIMULATION_MODE = os.getenv("ALLOW_SIMULATION_MODE", "true").strip().lower() in (
    "1",
    "true",
    "yes",
)

_tf_module = None


def _get_tf():
    """Lazy-import TensorFlow only when real .h5 model files exist."""
    global _tf_module
    if _tf_module is None:
        import absl.logging
        import tensorflow as tf

        absl.logging.set_verbosity(absl.logging.ERROR)
        _tf_module = tf
    return _tf_module


class DummyModel:
    """Fallback simulation model used only when trained .h5 weights are not yet deployed."""

    is_simulation = True

    def __init__(self, expected_shape=(None, 128, 128, 1)):
        self._input_shape = expected_shape

    @property
    def input_shape(self):
        return self._input_shape

    def predict(self, x, verbose=0):
        batch_size = x.shape[0] if hasattr(x, "shape") else 1
        base_fake = 0.92
        noise = np.random.uniform(-0.03, 0.04, size=(batch_size, 1))
        fake_probs = np.clip(base_fake + noise, 0.0, 1.0)
        real_probs = 1.0 - fake_probs
        return np.hstack((real_probs, fake_probs))


def _resolve_model_path(rel_or_abs: str) -> str:
    if os.path.isabs(rel_or_abs):
        return rel_or_abs
    if rel_or_abs.startswith("models/") or rel_or_abs.startswith("models\\"):
        filename = os.path.basename(rel_or_abs)
        return os.path.join(MODELS_DIR, filename)
    return os.path.join(BACKEND_ROOT, rel_or_abs)


def _download_if_configured(target_path: str, url_env_name: Optional[str]) -> None:
    if not url_env_name or os.path.exists(target_path):
        return
    url = os.getenv(url_env_name, "").strip()
    if not url:
        return

    os.makedirs(os.path.dirname(target_path), exist_ok=True)
    tmp_path = target_path + ".downloading"
    try:
        logger.info("Downloading model from %s to %s...", url_env_name, target_path)
        urllib.request.urlretrieve(url, tmp_path)
        os.replace(tmp_path, target_path)
        logger.info("Successfully downloaded model to %s", target_path)
    except Exception as e:
        logger.error("Failed to download model from %s: %s", url_env_name, e)
        if os.path.exists(tmp_path):
            try:
                os.unlink(tmp_path)
            except Exception:
                pass


def _load_keras_model(resolved_path: str):
    tf = _get_tf()
    with warnings.catch_warnings():
        warnings.filterwarnings(
            "ignore",
            message="Do not pass an `input_shape`/`input_dim` argument to a layer.",
        )
        model = tf.keras.models.load_model(resolved_path, compile=False)
    setattr(model, "is_simulation", False)
    logger.info("Loaded real model from %s", resolved_path)
    return model


def load_model_safe(
    path: str,
    fallback_paths: Optional[list[str]] = None,
    url_env_name: Optional[str] = None,
    dummy_input_shape=(None, 224, 224, 3),
):
    candidate_paths = [_resolve_model_path(path)]
    if fallback_paths:
        candidate_paths.extend(_resolve_model_path(p) for p in fallback_paths)

    _download_if_configured(candidate_paths[0], url_env_name)

    resolved_existing = next((p for p in candidate_paths if os.path.exists(p)), None)

    if resolved_existing:
        try:
            return _load_keras_model(resolved_existing)
        except Exception as e:
            logger.error("Error loading %s: %s", resolved_existing, e)

    if ALLOW_SIMULATION_MODE:
        logger.warning(
            "Model file not found (%s). Using Simulation DummyModel because ALLOW_SIMULATION_MODE=true.",
            candidate_paths[0],
        )
        return DummyModel(expected_shape=dummy_input_shape)

    logger.error(
        "Model file not found (%s) and ALLOW_SIMULATION_MODE=false.",
        candidate_paths[0],
    )
    return None


def _load_all_models():
    img_path = os.getenv("IMAGE_MODEL_PATH", "models/deepfake_detection_inception.h5")
    audio_path_1 = os.getenv("AUDIO_MODEL_PATH", "models/audio_classifier.h5")
    audio_path_2 = os.getenv("AUDIO_MODEL_2_PATH", "models/audio_classifier_2.h5")

    real_img = load_model_safe(
        img_path,
        fallback_paths=["models/deepfake_detection_model.h5"],
        url_env_name="IMAGE_MODEL_URL",
        dummy_input_shape=(None, 224, 224, 3),
    )
    imgs = {"deepfake_inception": real_img} if real_img is not None else {}

    auds = {}
    for key, path, url_env in [
        ("audio_classifier_1", audio_path_1, "AUDIO_MODEL_URL"),
        ("audio_classifier_2", audio_path_2, "AUDIO_MODEL_2_URL"),
    ]:
        resolved = _resolve_model_path(path)
        _download_if_configured(resolved, url_env)
        if os.path.exists(resolved):
            try:
                auds[key] = _load_keras_model(resolved)
            except Exception as e:
                logger.error("Error loading %s: %s", resolved, e)

    if not auds and ALLOW_SIMULATION_MODE:
        logger.warning(
            "No audio model files found in %s. Using Simulation DummyModel because ALLOW_SIMULATION_MODE=true.",
            MODELS_DIR,
        )
        auds["audio_classifier_1"] = DummyModel(expected_shape=(None, 128, 128, 1))

    return imgs, auds


image_models, audio_models = _load_all_models()


def is_simulation_models(models_dict: Dict[str, object]) -> bool:
    if not models_dict:
        return False
    return all(getattr(m, "is_simulation", False) for m in models_dict.values())


def get_model_status() -> Dict[str, object]:
    return {
        "models_dir": MODELS_DIR,
        "allow_simulation_mode": ALLOW_SIMULATION_MODE,
        "image_models": {
            name: ("simulation" if getattr(m, "is_simulation", False) else "real")
            for name, m in image_models.items()
        },
        "audio_models": {
            name: ("simulation" if getattr(m, "is_simulation", False) else "real")
            for name, m in audio_models.items()
        },
        "using_simulation": is_simulation_models(image_models)
        or is_simulation_models(audio_models),
    }
