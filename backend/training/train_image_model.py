"""
Train the Deepfake Image/Video-Frame Classifier (InceptionV3)
Matches backend/app/preprocess.py preprocessing & 2-class [real, fake] softmax output.

Usage (Kaggle / Colab GPU recommended):
    python train_image_model.py --data_dir /path/to/Dataset --output ../models/deepfake_detection_inception.h5

Expected folder layout inside --data_dir:
    Dataset/
      Train/
        Real/   (or real/)
        Fake/   (or fake/)
      Validation/
        Real/
        Fake/
      Test/ (optional)
        Real/
        Fake/
"""

import argparse
import os
import tensorflow as tf
from tensorflow.keras.applications import InceptionV3
from tensorflow.keras.applications.inception_v3 import preprocess_input
from tensorflow.keras.callbacks import EarlyStopping, ModelCheckpoint, ReduceLROnPlateau
from tensorflow.keras.layers import Dense, Dropout, GlobalAveragePooling2D
from tensorflow.keras.models import Model
from tensorflow.keras.optimizers import Adam
from tensorflow.keras.preprocessing.image import ImageDataGenerator


def resolve_class_names(directory: str) -> list[str]:
    entries = {d.lower(): d for d in os.listdir(directory) if os.path.isdir(os.path.join(directory, d))}
    if "real" not in entries or "fake" not in entries:
        raise ValueError(f"Expected 'real' and 'fake' subdirectories inside {directory}, found {list(entries.values())}")
    # Enforce index 0 = real, index 1 = fake (matches backend _extract_fake_prob_from_model_output)
    return [entries["real"], entries["fake"]]


def build_model(learning_rate: float = 1e-4) -> Model:
    base = InceptionV3(weights="imagenet", include_top=False, input_shape=(224, 224, 3))
    for layer in base.layers[:-30]:
        layer.trainable = False
    for layer in base.layers[-30:]:
        layer.trainable = True

    x = GlobalAveragePooling2D()(base.output)
    x = Dropout(0.4)(x)
    x = Dense(256, activation="relu")(x)
    x = Dropout(0.3)(x)
    outputs = Dense(2, activation="softmax")(x)

    model = Model(inputs=base.input, outputs=outputs)
    model.compile(
        optimizer=Adam(learning_rate=learning_rate),
        loss="categorical_crossentropy",
        metrics=["accuracy", tf.keras.metrics.AUC(name="auc")],
    )
    return model


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--data_dir", required=True, help="Root dataset folder containing Train/ and Validation/")
    parser.add_argument("--output", default="../models/deepfake_detection_inception.h5")
    parser.add_argument("--epochs", type=int, default=15)
    parser.add_argument("--batch_size", type=int, default=32)
    args = parser.parse_args()

    train_dir = os.path.join(args.data_dir, "Train")
    val_dir = os.path.join(args.data_dir, "Validation")
    test_dir = os.path.join(args.data_dir, "Test")

    classes = resolve_class_names(train_dir)
    print(f"Class order locked to [0=real, 1=fake]: {classes}")

    train_gen = ImageDataGenerator(
        preprocessing_function=preprocess_input,
        rotation_range=15,
        width_shift_range=0.1,
        height_shift_range=0.1,
        horizontal_flip=True,
    ).flow_from_directory(
        train_dir,
        target_size=(224, 224),
        batch_size=args.batch_size,
        classes=classes,
        class_mode="categorical",
        shuffle=True,
    )

    val_gen = ImageDataGenerator(
        preprocessing_function=preprocess_input
    ).flow_from_directory(
        val_dir,
        target_size=(224, 224),
        batch_size=args.batch_size,
        classes=resolve_class_names(val_dir),
        class_mode="categorical",
        shuffle=False,
    )

    os.makedirs(os.path.dirname(os.path.abspath(args.output)), exist_ok=True)
    model = build_model()

    callbacks = [
        ModelCheckpoint(args.output, monitor="val_auc", mode="max", save_best_only=True, verbose=1),
        ReduceLROnPlateau(monitor="val_loss", factor=0.5, patience=2, verbose=1),
        EarlyStopping(monitor="val_auc", mode="max", patience=4, restore_best_weights=True),
    ]

    model.fit(train_gen, validation_data=val_gen, epochs=args.epochs, callbacks=callbacks)
    model.save(args.output)
    print(f"Saved image deepfake model to {args.output}")

    if os.path.isdir(test_dir):
        test_gen = ImageDataGenerator(
            preprocessing_function=preprocess_input
        ).flow_from_directory(
            test_dir,
            target_size=(224, 224),
            batch_size=args.batch_size,
            classes=resolve_class_names(test_dir),
            class_mode="categorical",
            shuffle=False,
        )
        metrics = model.evaluate(test_gen, verbose=1)
        print("Test metrics:", dict(zip(model.metrics_names, metrics)))


if __name__ == "__main__":
    main()
