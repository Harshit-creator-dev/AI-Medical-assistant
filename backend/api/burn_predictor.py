"""
Burn Injury Prediction ML module.
Classifies injury images into: First Degree, Second Degree, Third Degree.

Strategy:
  1. Try to load saved model from burn_model.h5 (fast path)
  2. If not found, build + train a simple CNN on the dataset (slow path)
  3. Save trained model for future requests
"""

import os
import numpy as np
from PIL import Image
import cv2
import warnings
warnings.filterwarnings('ignore')

from django.conf import settings

# Class labels
CLASS_NAMES = ['first degree', 'second degree', 'third degree']
CLASS_DISPLAY = {
    'first degree': 'First Degree Burn (Mild)',
    'second degree': 'Second Degree Burn (Moderate)',
    'third degree': 'Third Degree Burn (Severe)',
}
IMG_SIZE = 224

# Global model — loaded once
_model = None


def _preprocess_image_array(img_array):
    """Apply the same preprocessing as the training notebook."""
    img_uint8 = img_array.astype(np.uint8)

    # Step 1: Bilateral filter (denoise)
    bgr = cv2.cvtColor(img_uint8, cv2.COLOR_RGB2BGR)
    denoised = cv2.bilateralFilter(bgr, d=9, sigmaColor=75, sigmaSpace=75)
    img = cv2.cvtColor(denoised, cv2.COLOR_BGR2RGB)

    # Step 2: CLAHE contrast enhancement
    bgr = cv2.cvtColor(img, cv2.COLOR_RGB2BGR)
    lab = cv2.cvtColor(bgr, cv2.COLOR_BGR2LAB)
    clahe = cv2.createCLAHE(clipLimit=2.0, tileGridSize=(8, 8))
    lab[:, :, 0] = clahe.apply(lab[:, :, 0])
    img = cv2.cvtColor(cv2.cvtColor(lab, cv2.COLOR_LAB2BGR), cv2.COLOR_BGR2RGB)

    # Step 3: Normalize
    return img.astype(np.float32) / 255.0


def _build_model():
    """Build a MobileNetV2-based transfer learning model."""
    try:
        import tensorflow as tf
        from tensorflow.keras.applications import MobileNetV2
        from tensorflow.keras import layers, models

        base = MobileNetV2(
            input_shape=(IMG_SIZE, IMG_SIZE, 3),
            include_top=False,
            weights='imagenet'
        )
        base.trainable = False

        model = models.Sequential([
            base,
            layers.GlobalAveragePooling2D(),
            layers.Dense(128, activation='relu'),
            layers.Dropout(0.3),
            layers.Dense(len(CLASS_NAMES), activation='softmax')
        ])
        model.compile(
            optimizer='adam',
            loss='categorical_crossentropy',
            metrics=['accuracy']
        )
        return model
    except ImportError:
        return None


def _train_and_save_model():
    """Train the model on the dataset and save to burn_model.h5."""
    try:
        import tensorflow as tf
        from tensorflow.keras.preprocessing.image import ImageDataGenerator
        from tensorflow.keras import callbacks

        train_dir = os.path.join(settings.BURN_DATASET_PATH, 'train')
        if not os.path.exists(train_dir):
            return None

        print("[INFO] Training burn injury model (first-time setup, please wait ~5 min)...")

        model = _build_model()
        if model is None:
            return None

        datagen = ImageDataGenerator(
            preprocessing_function=lambda x: _preprocess_image_array(x),
            validation_split=0.2,
            rotation_range=30,
            horizontal_flip=True,
            zoom_range=0.2,
        )

        train_gen = datagen.flow_from_directory(
            train_dir,
            target_size=(IMG_SIZE, IMG_SIZE),
            batch_size=16,
            class_mode='categorical',
            classes=CLASS_NAMES,
            subset='training',
            shuffle=True,
        )
        val_gen = datagen.flow_from_directory(
            train_dir,
            target_size=(IMG_SIZE, IMG_SIZE),
            batch_size=16,
            class_mode='categorical',
            classes=CLASS_NAMES,
            subset='validation',
            shuffle=False,
        )

        early_stop = callbacks.EarlyStopping(patience=5, restore_best_weights=True)

        model.fit(
            train_gen,
            validation_data=val_gen,
            epochs=20,
            callbacks=[early_stop],
            verbose=1,
        )

        # Save model
        model_path = settings.BURN_MODEL_PATH
        model.save(model_path)
        print(f"[SUCCESS] Burn model saved to {model_path}")
        return model

    except Exception as e:
        print(f"[WARNING] Could not train burn model: {e}")
        return None


def load_model():
    """Load or build the burn injury model."""
    global _model
    if _model is None:
        model_path = settings.BURN_MODEL_PATH
        if os.path.exists(model_path):
            try:
                import tensorflow as tf
                _model = tf.keras.models.load_model(model_path)
                print(f"[SUCCESS] Burn model loaded from {model_path}")
            except Exception as e:
                print(f"[WARNING] Could not load burn model: {e}")
                _model = _train_and_save_model()
        else:
            _model = _train_and_save_model()
    return _model


def predict_burn(image_file):
    """
    Predict burn degree from an uploaded image file.
    
    Args:
        image_file: Django UploadedFile / file-like object
    
    Returns:
        dict with 'label' (display name) and 'confidence' (0-100%)
    """
    model = load_model()

    if model is None:
        # Fallback: return a default message when TF not available
        return {
            'label': 'Model Unavailable (TensorFlow not installed)',
            'confidence': 0,
            'raw_class': 'unknown',
        }

    # Load and preprocess image
    pil_img = Image.open(image_file).convert('RGB')
    pil_img = pil_img.resize((IMG_SIZE, IMG_SIZE))
    img_array = np.array(pil_img)

    preprocessed = _preprocess_image_array(img_array)
    batch = np.expand_dims(preprocessed, axis=0)

    predictions = model.predict(batch, verbose=0)
    class_idx = int(np.argmax(predictions[0]))
    confidence = float(predictions[0][class_idx]) * 100

    raw_class = CLASS_NAMES[class_idx]
    display_label = CLASS_DISPLAY.get(raw_class, raw_class.title())

    return {
        'label': display_label,
        'confidence': round(confidence, 1),
        'raw_class': raw_class,
    }
