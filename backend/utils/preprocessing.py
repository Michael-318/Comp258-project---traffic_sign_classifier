# -*- coding: utf-8 -*-
"""
Created on Thu Nov 27 23:13:06 2025

@author: Michael
"""

import tensorflow as tf

IMG_SIZE = (64, 64)

def preprocess_image_for_inference(image_bytes):
    """Preprocess raw uploaded image bytes to match model input."""
    img = tf.image.decode_image(image_bytes, channels=3)
    img = tf.image.resize(img, IMG_SIZE)
    img = tf.cast(img, tf.float32) / 255.0
    img = tf.expand_dims(img, axis=0)  # shape: (1, 64, 64, 3)
    return img
