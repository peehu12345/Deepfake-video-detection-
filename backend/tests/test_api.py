import io
import os
import sys
import tempfile
import unittest

import cv2
import numpy as np
import soundfile as sf
from PIL import Image

# Configure isolated temporary test directory BEFORE importing app modules
_TEST_TMP = tempfile.TemporaryDirectory()
os.environ["DB_PATH"] = os.path.join(_TEST_TMP.name, "test_app.db")
os.environ["SECRET_KEY"] = "test-secret-key-for-automated-suite"
os.environ["ALLOW_SIMULATION_MODE"] = "true"
os.environ["USE_PRETRAINED_IMAGE_ONNX"] = "false"
os.chdir(_TEST_TMP.name)

BACKEND_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if BACKEND_DIR not in sys.path:
    sys.path.insert(0, BACKEND_DIR)

from fastapi.testclient import TestClient
from app.main import app


class BackendAPITestSuite(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.client = TestClient(app)

    @classmethod
    def tearDownClass(cls):
        os.chdir(BACKEND_DIR)
        _TEST_TMP.cleanup()

    def _register_and_login(self, email: str, name: str = "Test User", password: str = "StrongPass123"):
        reg = self.client.post("/register", json={"name": name, "email": email, "password": password})
        self.assertEqual(reg.status_code, 200, reg.text)
        login = self.client.post("/login", json={"email": email, "password": password})
        self.assertEqual(login.status_code, 200, login.text)
        token = login.json()["access_token"]
        return {"Authorization": f"Bearer {token}"}

    def test_01_health_endpoint(self):
        res = self.client.get("/health")
        self.assertEqual(res.status_code, 200)
        body = res.json()
        self.assertEqual(body["status"], "ok")
        self.assertEqual(body["database"], "sqlite")
        self.assertIn("models", body)

    def test_02_auth_flow_and_validation(self):
        headers = self._register_and_login("client@company.com", name="Priya Client")

        # Duplicate email rejected cleanly
        dup = self.client.post(
            "/register",
            json={"name": "Priya", "email": "CLIENT@company.com", "password": "StrongPass123"},
        )
        self.assertEqual(dup.status_code, 400)
        self.assertEqual(dup.json()["detail"], "Email already exists")

        # Wrong password rejected
        bad_login = self.client.post(
            "/login", json={"email": "client@company.com", "password": "WrongPassword"}
        )
        self.assertEqual(bad_login.status_code, 401)

        # /me requires valid token
        unauth = self.client.get("/me")
        self.assertEqual(unauth.status_code, 401)

        me = self.client.get("/me", headers=headers)
        self.assertEqual(me.status_code, 200)
        self.assertEqual(me.json()["user"]["email"], "client@company.com")

    def test_03_protected_endpoints_reject_anonymous(self):
        self.assertEqual(self.client.get("/api/results/").status_code, 401)

    def test_04_image_audio_video_scans_and_history_persistence(self):
        headers = self._register_and_login("scanner@company.com", name="Scanner")

        # 1. Image Upload
        img = Image.fromarray(np.random.randint(0, 255, (224, 224, 3), dtype=np.uint8))
        img_buf = io.BytesIO()
        img.save(img_buf, format="JPEG")
        img_buf.seek(0)
        res_img = self.client.post(
            "/api/upload-image/",
            headers=headers,
            files={"file": ("sample.jpg", img_buf.getvalue(), "image/jpeg")},
        )
        self.assertEqual(res_img.status_code, 200, res_img.text)
        img_data = res_img.json()
        self.assertIn("scan_id", img_data)
        self.assertIn(img_data["overall_prediction"], ("real", "fake"))

        # 2. Audio Upload (1.2s WAV)
        sr = 16000
        wave = np.random.uniform(-0.5, 0.5, int(sr * 1.2)).astype(np.float32)
        wav_buf = io.BytesIO()
        sf.write(wav_buf, wave, samplerate=sr, format="WAV")
        res_aud = self.client.post(
            "/api/audio-upload/",
            headers=headers,
            files={"file": ("sample.wav", wav_buf.getvalue(), "audio/wav")},
        )
        self.assertEqual(res_aud.status_code, 200, res_aud.text)
        aud_data = res_aud.json()
        self.assertGreaterEqual(len(aud_data["results"]), 1)

        # 3. Video Upload (tiny valid MP4)
        vid_path = os.path.join(_TEST_TMP.name, "tiny.mp4")
        writer = cv2.VideoWriter(vid_path, cv2.VideoWriter_fourcc(*"mp4v"), 10, (64, 64))
        for _ in range(10):
            frame = np.random.randint(0, 255, (64, 64, 3), dtype=np.uint8)
            writer.write(frame)
        writer.release()
        with open(vid_path, "rb") as vf:
            res_vid = self.client.post(
                "/api/upload/",
                headers=headers,
                files={"file": ("tiny.mp4", vf.read(), "video/mp4")},
            )
        self.assertEqual(res_vid.status_code, 200, res_vid.text)
        vid_data = res_vid.json()
        self.assertGreaterEqual(len(vid_data["results"]), 1)

        # 4. History persisted in SQLite DB
        hist = self.client.get("/api/results/", headers=headers)
        self.assertEqual(hist.status_code, 200)
        scans = hist.json()["scans"]
        self.assertEqual(len(scans), 3)
        media_types = {s["media_type"] for s in scans}
        self.assertEqual(media_types, {"image", "audio", "video"})

        # 5. Delete single scan and clear remaining
        del_one = self.client.delete(f"/api/results/{img_data['scan_id']}", headers=headers)
        self.assertEqual(del_one.status_code, 200)
        hist_after_one = self.client.get("/api/results/", headers=headers).json()["scans"]
        self.assertEqual(len(hist_after_one), 2)

        del_all = self.client.delete("/api/results/", headers=headers)
        self.assertEqual(del_all.status_code, 200)
        self.assertEqual(del_all.json()["deleted"], 2)


if __name__ == "__main__":
    unittest.main()
