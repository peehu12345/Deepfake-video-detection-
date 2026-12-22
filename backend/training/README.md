# Model Training Guide (Real `.h5` Weights for Production)

The existing notebooks in `notebooks/` only cover image/frame training (`usinglstmcnn.ipynb`) and frame evaluation (`final.ipynb`), and have class-index/preprocessing differences from the FastAPI backend.

Use the scripts in `backend/training/` on **Kaggle** or **Google Colab (T4 GPU)** so the trained `.h5` files match `backend/app/preprocess.py` and `backend/app/routes/predictions.py` exactly (`index 0 = real`, `index 1 = fake`).

## 1. Image & Video Frame Model (`deepfake_detection_inception.h5`)

* Recommended Kaggle dataset: **Deepfake and Real Images** (`manjilkarki/deepfake-and-real-images`, which has `Dataset/Train`, `Dataset/Validation`, `Dataset/Test` with `Real/` and `Fake/` folders).
* Run on GPU:
  ```bash
  python train_image_model.py \
    --data_dir /kaggle/input/deepfake-and-real-images/Dataset \
    --output deepfake_detection_inception.h5 \
    --epochs 15
  ```
* If you use a model trained with `notebooks/usinglstmcnn.ipynb` (`rescale=1./255`), rename it to `deepfake_detection_model.h5` and set `IMAGE_PREPROCESS_MODE=rescale` in the backend `.env`.

## 2. Audio Deepfake Model (`audio_classifier.h5`)

* Recommended Kaggle dataset: **Fake-or-Real (FoR) Dataset** or **ASVspoof** organized into `real/` and `fake/` folders.
* Run on GPU:
  ```bash
  python train_audio_model.py \
    --data_dir /kaggle/input/the-fake-or-real-dataset/for-norm/training \
    --output audio_classifier.h5 \
    --epochs 20
  ```

## 3. Deploying Trained Models to Live Backend

1. Place `deepfake_detection_inception.h5` and `audio_classifier.h5` inside `backend/models/` on your VPS/volume, **OR** upload them to Hugging Face / S3 / direct storage and set `IMAGE_MODEL_URL` and `AUDIO_MODEL_URL` in your backend environment variables.
2. Set `ALLOW_SIMULATION_MODE=false` in production so the server never serves simulated predictions.
