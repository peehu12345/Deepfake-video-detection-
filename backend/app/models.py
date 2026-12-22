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
DATA_DIR = os.getenv("DATA_DIR", os.path.join(BACKEND_ROOT, "data"))
ALLOW_SIMULATION_MODE = os.getenv("ALLOW_SIMULATION_MODE", "false").strip().lower() in (
    "1",
    "true",
    "yes",
)
USE_PRETRAINED_IMAGE_ONNX = os.getenv("USE_PRETRAINED_IMAGE_ONNX", "true").strip().lower() in (
    "1",
    "true",
    "yes",
)
DEFAULT_IMAGE_ONNX_URL = (
    "https://huggingface.co/onnx-community/Deep-Fake-Detector-v2-Model-ONNX"
    "/resolve/main/onnx/model_quantized.onnx"
)

_tf_module = None


def _get_tf():
    """Lazy-import TensorFlow only when custom .h5 model files exist."""
    global _tf_module
    if _tf_module is None:
        import absl.logging
        import tensorflow as tf

        absl.logging.set_verbosity(absl.logging.ERROR)
        _tf_module = tf
    return _tf_module


class DummyModel:
    """Fallback simulation model used only when ALLOW_SIMULATION_MODE=true and no real model is present."""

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


class OnnxViTImageModel:
    """ONNX Runtime wrapper for Vision Transformer deepfake image/frame classification."""

    is_simulation = False

    def __init__(self, onnx_path: str, index0_is_fake: bool = True):
        import onnxruntime as ort

        self.session = ort.InferenceSession(onnx_path, providers=["CPUExecutionProvider"])
        self.input_name = self.session.get_inputs()[0].name
        self.index0_is_fake = index0_is_fake

    @property
    def input_shape(self):
        return (None, 224, 224, 3)

    def predict(self, x, verbose=0):
        arr = np.asarray(x, dtype=np.float32)
        if arr.ndim == 3:
            arr = np.expand_dims(arr, axis=0)
        # preprocess_image returns NHWC (N, 224, 224, 3) normalized to [-1, 1]; ViT ONNX expects NCHW.
        nchw = np.transpose(arr, (0, 3, 1, 2)).astype(np.float32)
        logits = self.session.run(None, {self.input_name: nchw})[0]
        exp = np.exp(logits - np.max(logits, axis=-1, keepdims=True))
        probs = exp / np.sum(exp, axis=-1, keepdims=True)
        # Backend convention: column 0 = real, column 1 = fake.
        if self.index0_is_fake:
            return probs[:, [1, 0]].astype(np.float32)
        return probs[:, [0, 1]].astype(np.float32)


def _resolve_model_path(rel_or_abs: str) -> str:
    if os.path.isabs(rel_or_abs):
        return rel_or_abs
    if rel_or_abs.startswith("models/") or rel_or_abs.startswith("models\\"):
        filename = os.path.basename(rel_or_abs)
        return os.path.join(MODELS_DIR, filename)
    return os.path.join(BACKEND_ROOT, rel_or_abs)


def _download_file(url: str, target_path: str, label: str) -> bool:
    if not url or os.path.exists(target_path):
        return os.path.exists(target_path)
    os.makedirs(os.path.dirname(target_path), exist_ok=True)
    tmp_path = target_path + ".downloading"
    try:
        logger.info("Downloading %s model to %s...", label, target_path)
        req = urllib.request.Request(url, headers={"User-Agent": "DeepfakeDetector/1.1"})
        with urllib.request.urlopen(req, timeout=180) as resp, open(tmp_path, "wb") as out:
            while True:
                chunk = resp.read(1024 * 1024)
                if not chunk:
                    break
                out.write(chunk)
        os.replace(tmp_path, target_path)
        logger.info("Successfully downloaded %s model (%d bytes)", label, os.path.getsize(target_path))
        return True
    except Exception as e:
        logger.error("Failed to download %s model from %s: %s", label, url, e)
        if os.path.exists(tmp_path):
            try:
                os.unlink(tmp_path)
            except Exception:
                pass
        return False


def _load_keras_model(resolved_path: str):
    tf = _get_tf()
    with warnings.catch_warnings():
        warnings.filterwarnings(
            "ignore",
            message="Do not pass an `input_shape`/`input_dim` argument to a layer.",
        )
        model = tf.keras.models.load_model(resolved_path, compile=False)
    setattr(model, "is_simulation", False)
    logger.info("Loaded Keras model from %s", resolved_path)
    return model


def _load_image_model():
    img_path = os.getenv("IMAGE_MODEL_PATH", "models/deepfake_detection_inception.h5")
    custom_url = os.getenv("IMAGE_MODEL_URL", "").strip()

    # 1. Check custom Keras .h5 (or explicit .onnx) path / URL first
    candidate_paths = [
        _resolve_model_path(img_path),
        _resolve_model_path("models/deepfake_detection_model.h5"),
    ]
    if custom_url:
        _download_file(custom_url, candidate_paths[0], "IMAGE_MODEL_URL")

    for p in candidate_paths:
        if os.path.exists(p):
            try:
                if p.lower().endswith(".onnx"):
                    idx0_fake = os.getenv("ONNX_INDEX0_IS_FAKE", "true").lower() in ("1", "true", "yes")
                    return "vit_deepfake_onnx", OnnxViTImageModel(p, index0_is_fake=idx0_fake)
                return "deepfake_inception", _load_keras_model(p)
            except Exception as e:
                logger.error("Error loading image model %s: %s", p, e)

    # 2. Load verified pretrained ViT Deepfake ONNX model (cached in DATA_DIR/models so it persists on volume)
    if USE_PRETRAINED_IMAGE_ONNX:
        onnx_cache_dir = os.path.join(DATA_DIR, "models")
        onnx_path = os.path.join(onnx_cache_dir, "vit_deepfake_v2_int8.onnx")
        onnx_url = os.getenv("PRETRAINED_IMAGE_ONNX_URL", DEFAULT_IMAGE_ONNX_URL).strip()
        if _download_file(onnx_url, onnx_path, "pretrained ViT deepfake ONNX"):
            try:
                return "vit_deepfake_v2_onnx", OnnxViTImageModel(onnx_path, index0_is_fake=True)
            except Exception as e:
                logger.error("Error initializing ONNX image model %s: %s", onnx_path, e)

    # 3. Optional simulation fallback
    if ALLOW_SIMULATION_MODE:
        logger.warning("No real image model loaded; using Simulation DummyModel.")
        return "deepfake_simulation", DummyModel(expected_shape=(None, 224, 224, 3))

    return None, None


def _load_all_models():
    imgs = {}
    img_key, img_model = _load_image_model()
    if img_model is not None:
        imgs[img_key] = img_model

    audio_path_1 = os.getenv("AUDIO_MODEL_PATH", "models/audio_classifier.h5")
    audio_path_2 = os.getenv("AUDIO_MODEL_2_PATH", "models/audio_classifier_2.h5")

    auds = {}
    for key, path, url_env in [
        ("audio_classifier_1", audio_path_1, "AUDIO_MODEL_URL"),
        ("audio_classifier_2", audio_path_2, "AUDIO_MODEL_2_URL"),
    ]:
        resolved = _resolve_model_path(path)
        url = os.getenv(url_env, "").strip()
        if url:
            _download_file(url, resolved, url_env)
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
        "use_pretrained_image_onnx": USE_PRETRAINED_IMAGE_ONNX,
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
