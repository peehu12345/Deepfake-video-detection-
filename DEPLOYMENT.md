# Live Hosting & Production Deployment Guide

This project has two deployable parts:
1. **Frontend (`cryptoflow-1.0.0/`)** — React + Vite app hosted on **Vercel**
2. **Backend (`backend/`)** — FastAPI + TensorFlow + OpenCV + Librosa + FFmpeg hosted on a **VPS / Railway / Cloud VM (2–4 GB RAM minimum)**

> Why not host the backend on Vercel or Render Free (512 MB)?  
> TensorFlow + OpenCV + Librosa require **1.5–2+ GB RAM** and the `ffmpeg` binary. Hosting the backend on a 512 MB tier will cause out-of-memory crashes.

---

## Step 1: Train Real `.h5` AI Models (Kaggle / Google Colab GPU)

Right now no `.h5` weight files are bundled in `backend/models/`, so the server starts in **Simulation Mode** (`ALLOW_SIMULATION_MODE=true`) and marks predictions with `"is_simulation": true`.

Before delivering to the client, train the two models on free Kaggle or Google Colab GPUs using the scripts in [`backend/training/`](backend/training/README.md):
1. `train_image_model.py` -> outputs `deepfake_detection_inception.h5`
2. `train_audio_model.py` -> outputs `audio_classifier.h5`

Then either:
- Upload both `.h5` files directly into `backend/models/` on your backend server, **OR**
- Host them on Hugging Face / S3 and pass `IMAGE_MODEL_URL` and `AUDIO_MODEL_URL` in your backend environment variables.

---

## Step 2: Deploy the Backend (Docker / VPS / Railway)

### Option A: Ubuntu VPS (DigitalOcean / AWS EC2 / Hetzner — 4 GB RAM recommended)
1. Copy the repository onto your server and create `backend/.env` from `backend/.env.example`:
   ```bash
   cp backend/.env.example backend/.env
   ```
2. Generate a strong `SECRET_KEY`:
   ```bash
   python3 -c "import secrets; print(secrets.token_urlsafe(48))"
   ```
3. Put your trained `.h5` files in `backend/models/` and set:
   ```env
   ALLOW_SIMULATION_MODE=false
   ```
4. Start with Docker Compose:
   ```bash
   docker compose up -d --build
   ```
5. Put Nginx + Let's Encrypt HTTPS in front of port `8000` (e.g., `https://api.yourclientdomain.com`).
   Make sure Nginx allows large media uploads:
   ```nginx
   client_max_body_size 110M;
   ```

### Option B: Railway (Docker Service)
1. Push your repo to GitHub (make sure `backend/.env` and large `.h5` files stay gitignored).
2. Create a new Railway project -> **Deploy from GitHub Repo** -> set **Root Directory** to `backend`.
3. Railway automatically detects `backend/Dockerfile`.
4. Add a **Persistent Volume** mounted at `/app/data` (for SQLite `app.db`) and optionally `/app/models` (or use `IMAGE_MODEL_URL` / `AUDIO_MODEL_URL`).
5. Set Environment Variables in Railway from `backend/.env.example`:
   - `SECRET_KEY`
   - `DATA_DIR=/app/data`
   - `CORS_ORIGINS=https://your-vercel-app.vercel.app`
   - `ALLOW_SIMULATION_MODE=false` (after real `.h5` models are configured)
6. Ensure your Railway plan/service has at least **2–4 GB RAM**.
7. Verify deployment by opening `https://<your-railway-domain>/health`.

---

## Step 3: Deploy the Frontend on Vercel

1. Go to [Vercel](https://vercel.com) -> **Add New Project** -> import your GitHub repository.
2. Set **Root Directory** to `cryptoflow-1.0.0`.
3. **Framework Preset**: `Vite` (`npm run build`, output directory `dist`).
4. Add **Environment Variable**:
   - Name: `VITE_API_URL`
   - Value: `https://api.yourclientdomain.com` (your live backend URL from Step 2, **without** a trailing `/`)
5. Deploy! `cryptoflow-1.0.0/vercel.json` is already configured so refreshing `/dashboard`, `/upload`, or `/login` never returns a 404.

---

## Step 4: Final Client Handover Checklist

- [ ] `GET https://<backend>/health` returns `"status": "ok"`, `"ffmpeg_available": true`, and `"using_simulation": false`
- [ ] `ALLOW_SIMULATION_MODE=false` in backend `.env`
- [ ] `CORS_ORIGINS` matches the exact Vercel/custom frontend domain
- [ ] Tested Sign Up, Sign In, Video Scan, Image Scan, Audio Scan, and Dashboard History persistence on the live URL
