"""
Train the Deepfake Audio Classifier (2D Mel-Spectrogram CNN)
Matches backend/app/routes/predictions.py (_prepare_audio_input_for_model) exactly:
  - 16 kHz mono audio split into 1-second chunks
  - 128-bin mel-spectrogram -> power_to_db -> [0, 1] normalize -> resize (128, 128, 1)
  - 2-class softmax output: index 0 = real, index 1 = fake

Usage:
    python train_audio_model.py --data_dir /path/to/AudioDataset --output ../models/audio_classifier.h5

Expected folder layout inside --data_dir:
    AudioDataset/
      real/   (*.wav, *.mp3, *.flac)
      fake/   (*.wav, *.mp3, *.flac)
"""

import argparse
import glob
import os
import cv2
import librosa
import numpy as np
import tensorflow as tf
from sklearn.model_selection import train_test_split
from tensorflow.keras.callbacks import EarlyStopping, ModelCheckpoint, ReduceLROnPlateau
from tensorflow.keras.layers import (
    BatchNormalization,
    Conv2D,
    Dense,
    Dropout,
    GlobalAveragePooling2D,
    Input,
    MaxPooling2D,
)
from tensorflow.keras.models import Model
from tensorflow.keras.optimizers import Adam


AUDIO_EXTS = ("*.wav", "*.mp3", "*.flac", "*.ogg", "*.m4a")


def audio_chunk_to_spec(seg_y: np.ndarray, sr: int = 16000) -> np.ndarray:
    mel_spec = librosa.feature.melspectrogram(y=seg_y, sr=sr, n_mels=128)
    mel_db = librosa.power_to_db(mel_spec, ref=np.max).astype(np.float32)
    mel_db -= mel_db.min()
    denom = mel_db.max() + 1e-9
    if denom != 0:
        mel_db /= denom
    resized = cv2.resize(mel_db, (128, 128), interpolation=cv2.INTER_AREA)
    return resized[..., np.newaxis].astype(np.float32)


def load_audio_dataset(data_dir: str, max_files_per_class: int = 0):
    X, y = [], []
    sr = 16000
    seg_len = sr
    min_len = int(sr * 0.5)

    for label_idx, cls_name in [(0, "real"), (1, "fake")]:
        cls_dir = next(
            (
                os.path.join(data_dir, d)
                for d in os.listdir(data_dir)
                if d.lower() == cls_name and os.path.isdir(os.path.join(data_dir, d))
            ),
            None,
        )
        if not cls_dir:
            raise ValueError(f"Missing '{cls_name}' folder inside {data_dir}")

        files = []
        for pattern in AUDIO_EXTS:
            files.extend(glob.glob(os.path.join(cls_dir, "**", pattern), recursive=True))
        if max_files_per_class > 0:
            files = files[:max_files_per_class]

        print(f"Loading {len(files)} files for class '{cls_name}' (label={label_idx})...")
        for fpath in files:
            try:
                sig, _ = librosa.load(fpath, sr=sr, mono=True)
                for start in range(0, len(sig), seg_len):
                    seg = sig[start : start + seg_len]
                    if len(seg) < min_len:
                        continue
                    if len(seg) < seg_len:
                        seg = np.pad(seg, (0, seg_len - len(seg)), mode="constant")
                    X.append(audio_chunk_to_spec(seg, sr=sr))
                    y.append(label_idx)
            except Exception as e:
                print(f"Skipped {fpath}: {e}")

    return np.array(X, dtype=np.float32), tf.keras.utils.to_categorical(np.array(y), num_classes=2)


def build_audio_cnn() -> Model:
    inp = Input(shape=(128, 128, 1))
    x = Conv2D(32, (3, 3), activation="relu", padding="same")(inp)
    x = BatchNormalization()(x)
    x = MaxPooling2D((2, 2))(x)

    x = Conv2D(64, (3, 3), activation="relu", padding="same")(x)
    x = BatchNormalization()(x)
    x = MaxPooling2D((2, 2))(x)

    x = Conv2D(128, (3, 3), activation="relu", padding="same")(x)
    x = BatchNormalization()(x)
    x = MaxPooling2D((2, 2))(x)

    x = GlobalAveragePooling2D()(x)
    x = Dropout(0.4)(x)
    x = Dense(128, activation="relu")(x)
    x = Dropout(0.3)(x)
    out = Dense(2, activation="softmax")(x)

    model = Model(inputs=inp, outputs=out)
    model.compile(
        optimizer=Adam(learning_rate=1e-3),
        loss="categorical_crossentropy",
        metrics=["accuracy", tf.keras.metrics.AUC(name="auc")],
    )
    return model


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--data_dir", required=True, help="Folder containing real/ and fake/ audio subdirectories")
    parser.add_argument("--output", default="../models/audio_classifier.h5")
    parser.add_argument("--epochs", type=int, default=20)
    parser.add_argument("--batch_size", type=int, default=32)
    parser.add_argument("--max_files", type=int, default=0, help="Optional limit per class (0 = all)")
    args = parser.parse_args()

    X, y = load_audio_dataset(args.data_dir, max_files_per_class=args.max_files)
    X_train, X_val, y_train, y_val = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=np.argmax(y, axis=1)
    )

    os.makedirs(os.path.dirname(os.path.abspath(args.output)), exist_ok=True)
    model = build_audio_cnn()

    callbacks = [
        ModelCheckpoint(args.output, monitor="val_auc", mode="max", save_best_only=True, verbose=1),
        ReduceLROnPlateau(monitor="val_loss", factor=0.5, patience=3, verbose=1),
        EarlyStopping(monitor="val_auc", mode="max", patience=5, restore_best_weights=True),
    ]

    model.fit(
        X_train,
        y_train,
        validation_data=(X_val, y_val),
        epochs=args.epochs,
        batch_size=args.batch_size,
        callbacks=callbacks,
    )
    model.save(args.output)
    print(f"Saved audio deepfake model to {args.output}")


if __name__ == "__main__":
    main()
