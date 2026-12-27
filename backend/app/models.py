import logging
import os
import urllib.request
import warnings
from typing import Dict, Optional

os.environ["TF_ENABLE_ONEDNN_OPTS"] = "0"
os.environ["TF_CPP_MIN_LOG_LEVEL"] = "2"

from PIL import Image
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
    "https://huggingface.co/buildborderless/CommunityForensics-DeepfakeDet-ViT"
    "/resolve/main/onnx/model.onnx"
)
DEFAULT_AI_SCENE_ONNX_URL = (
    "https://huggingface.co/prithivMLmods/AI-vs-Deepfake-vs-Real-ONNX"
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


def _create_ort_session(onnx_path: str):
    import onnxruntime as ort

    opts = ort.SessionOptions()
    opts.intra_op_num_threads = 2
    opts.inter_op_num_threads = 1
    return ort.InferenceSession(onnx_path, sess_options=opts, providers=["CPUExecutionProvider"])


class CommunityForensicsViTModel:
    """CVPR 2025 CommunityForensics ViT-Small (384x384 CLIP-normalized single-logit sigmoid)."""

    is_simulation = False
    _MEAN = np.array([0.48145466, 0.4578275, 0.40821073], dtype=np.float32)
    _STD = np.array([0.26862954, 0.26130258, 0.27577711], dtype=np.float32)

    def __init__(self, onnx_path: str):
        self.session = _create_ort_session(onnx_path)
        self.input_name = self.session.get_inputs()[0].name

    @property
    def input_shape(self):
        return (None, 384, 384, 3)

    def _preprocess_pil(self, pil_img: Image.Image) -> np.ndarray:
        w, h = pil_img.size
        scale = 440.0 / max(1, min(w, h))
        nw, nh = max(384, int(round(w * scale))), max(384, int(round(h * scale)))
        resized = pil_img.resize((nw, nh), Image.BICUBIC)
        left, top = (nw - 384) // 2, (nh - 384) // 2
        cropped = resized.crop((left, top, left + 384, top + 384))
        arr = ((np.array(cropped, dtype=np.float32) / 255.0) - self._MEAN) / self._STD
        return np.transpose(np.expand_dims(arr, axis=0), (0, 3, 1, 2)).astype(np.float32)

    def _score_pil(self, pil_img: Image.Image) -> float:
        nchw = self._preprocess_pil(pil_img)
        raw = self.session.run(None, {self.input_name: nchw})[0]
        val = np.squeeze(raw)
        if val.size == 1:
            logit = float(np.clip(float(val), -40.0, 40.0))
            return float(1.0 / (1.0 + np.exp(-logit)))
        exp = np.exp(val - np.max(val))
        probs = exp / np.sum(exp)
        return float(probs[1] if probs.size > 1 else probs[0])

    def predict_pil(self, full_pil: Image.Image, crop_pil: Optional[Image.Image] = None) -> np.ndarray:
        target = crop_pil if crop_pil is not None else full_pil
        fake_prob = self._score_pil(target)
        # If full frame shows very high forgery signal (e.g., composited backdrop), surface it
        if crop_pil is not None and fake_prob < 0.45:
            full_prob = self._score_pil(full_pil)
            if full_prob > 0.85:
                fake_prob = max(fake_prob, float(full_prob * 0.9))
        real_prob = 1.0 - fake_prob
        return np.array([[real_prob, fake_prob]], dtype=np.float32)

    def predict(self, x, verbose=0):
        arr = np.asarray(x, dtype=np.float32)
        if arr.ndim == 3:
            arr = np.expand_dims(arr, axis=0)
        # Handle [-1, 1] array inputs from legacy callers/tests cleanly
        imgs_01 = np.clip((arr + 1.0) * 0.5, 0.0, 1.0) if arr.min() < -0.05 else np.clip(arr, 0.0, 1.0)
        out = []
        for item in imgs_01:
            pil_img = Image.fromarray((item * 255.0).astype(np.uint8))
            out.append(self.predict_pil(pil_img)[0])
        return np.array(out, dtype=np.float32)


class GenerativeAISceneModel:
    """3-class ViT guard (0=Artificial, 1=Deepfake, 2=Real) for non-face CGI / AI art."""

    is_simulation = False

    def __init__(self, onnx_path: str):
        self.session = _create_ort_session(onnx_path)
        self.input_name = self.session.get_inputs()[0].name

    @property
    def input_shape(self):
        return (None, 224, 224, 3)

    def predict_pil(self, full_pil: Image.Image, crop_pil: Optional[Image.Image] = None) -> np.ndarray:
        arr = (np.array(full_pil.resize((224, 224), Image.BICUBIC), dtype=np.float32) / 127.5) - 1.0
        nchw = np.transpose(np.expand_dims(arr, axis=0), (0, 3, 1, 2)).astype(np.float32)
        logits = self.session.run(None, {self.input_name: nchw})[0][0]
        exp = np.exp(logits - np.max(logits))
        probs = exp / np.sum(exp)
        ai_p, df_p, real_p = float(probs[0]), float(probs[1]), float(probs[2])
        # Surface clear synthetic CGI/diffusion art without overriding clean real portraits
        if ai_p > 0.36 and ai_p > real_p:
            fake_prob = min(0.95, ai_p + (1.0 - real_p) * 0.45)
        else:
            fake_prob = float(max(0.0, min(1.0, (ai_p + df_p) * 0.35)))
        return np.array([[1.0 - fake_prob, fake_prob]], dtype=np.float32)

    def predict(self, x, verbose=0):
        arr = np.asarray(x, dtype=np.float32)
        if arr.ndim == 3:
            arr = np.expand_dims(arr, axis=0)
        nchw = np.transpose(arr, (0, 3, 1, 2)).astype(np.float32)
        logits = self.session.run(None, {self.input_name: nchw})[0]
        out = []
        for lg in logits:
            exp = np.exp(lg - np.max(lg))
            probs = exp / np.sum(exp)
            fake_p = float(probs[0] + probs[1])
            out.append([float(probs[2]), fake_p])
        return np.array(out, dtype=np.float32)


class OnnxViTImageModel:
    """Generic ONNX Runtime wrapper for explicit custom .onnx models (default 0=Real, 1=Fake)."""

    is_simulation = False

    def __init__(self, onnx_path: str, index0_is_fake: bool = False):
        self.session = _create_ort_session(onnx_path)
        self.input_name = self.session.get_inputs()[0].name
        self.index0_is_fake = index0_is_fake

    @property
    def input_shape(self):
        return (None, 224, 224, 3)

    def predict(self, x, verbose=0):
        arr = np.asarray(x, dtype=np.float32)
        if arr.ndim == 3:
            arr = np.expand_dims(arr, axis=0)
        nchw = np.transpose(arr, (0, 3, 1, 2)).astype(np.float32)
        logits = self.session.run(None, {self.input_name: nchw})[0]
        exp = np.exp(logits - np.max(logits, axis=-1, keepdims=True))
        probs = exp / np.sum(exp, axis=-1, keepdims=True)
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


def _load_image_models():
    imgs = {}
    img_path = os.getenv("IMAGE_MODEL_PATH", "models/deepfake_detection_inception.h5")
    custom_url = os.getenv("IMAGE_MODEL_URL", "").strip()

    # 1. Check explicit custom Keras .h5 (or explicit .onnx) path / URL first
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
                    idx0_fake = os.getenv("ONNX_INDEX0_IS_FAKE", "false").lower() in ("1", "true", "yes")
                    imgs["custom_deepfake_onnx"] = OnnxViTImageModel(p, index0_is_fake=idx0_fake)
                    return imgs
                imgs["deepfake_inception"] = _load_keras_model(p)
                return imgs
            except Exception as e:
                logger.error("Error loading image model %s: %s", p, e)

    # 2. Load CVPR 2025 CommunityForensics ViT + AI-vs-Deepfake-vs-Real ONNX guard
    if USE_PRETRAINED_IMAGE_ONNX:
        onnx_cache_dir = os.path.join(DATA_DIR, "models")
        # Remove legacy broken int8 cache to keep persistent volume compact
        stale_v2 = os.path.join(onnx_cache_dir, "vit_deepfake_v2_int8.onnx")
        if os.path.exists(stale_v2):
            try:
                os.unlink(stale_v2)
            except Exception:
                pass

        cf_path = os.path.join(onnx_cache_dir, "community_forensics_vit_384.onnx")
        cf_url = os.getenv("PRETRAINED_IMAGE_ONNX_URL", DEFAULT_IMAGE_ONNX_URL).strip()
        if _download_file(cf_url, cf_path, "CommunityForensics ViT ONNX"):
            try:
                imgs["community_forensics_vit"] = CommunityForensicsViTModel(cf_path)
            except Exception as e:
                logger.error("Error initializing CommunityForensics model %s: %s", cf_path, e)

        ai_path = os.path.join(onnx_cache_dir, "ai_vs_df_vs_real_int8.onnx")
        ai_url = os.getenv("PRETRAINED_AI_SCENE_ONNX_URL", DEFAULT_AI_SCENE_ONNX_URL).strip()
        if _download_file(ai_url, ai_path, "GenerativeAI Scene ONNX"):
            try:
                imgs["generative_ai_guard"] = GenerativeAISceneModel(ai_path)
            except Exception as e:
                logger.error("Error initializing GenerativeAI guard %s: %s", ai_path, e)

        if imgs:
            return imgs

    # 3. Optional simulation fallback
    if ALLOW_SIMULATION_MODE:
        logger.warning("No real image model loaded; using Simulation DummyModel.")
        imgs["deepfake_simulation"] = DummyModel(expected_shape=(None, 224, 224, 3))

    return imgs


def _load_all_models():
    imgs = _load_image_models()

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
