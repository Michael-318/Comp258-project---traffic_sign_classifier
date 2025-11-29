# -*- coding: utf-8 -*-
"""
Created on Thu Nov 27 23:16:28 2025

@author: Michael
"""

from fastapi import APIRouter, UploadFile, File
import tensorflow as tf
import json
import numpy as np
from utils.preprocessing import preprocess_image_for_inference
import os

router = APIRouter()

MODEL_PATH = "model/traffic_model.h5"
model = tf.keras.models.load_model(MODEL_PATH)

# Load class names
with open("class_mapping.json", "r") as f:
    CLASS_NAMES = json.load(f)


@router.post("/predict")
async def predict_sign(file: UploadFile = File(...)):
    image_bytes = await file.read()

    # preprocess
    img = preprocess_image_for_inference(image_bytes)

    # predict
    preds = model.predict(img)[0]  # shape (num_classes,)
    class_id = int(np.argmax(preds))
    confidence = float(np.max(preds))

    return {
        "classId": class_id,
        "label": CLASS_NAMES.get(str(class_id), "Unknown"),
        "confidence": round(confidence, 4)
    }
