"""
DropGuard backend (Flask).

What this file does:
  1. Loads the saved ML pipeline ONCE when the server starts.
  2. GET  /health      -> tells you the server and model are working.
  3. GET  /model-info  -> facts about the model (shown on the frontend).
  4. POST /predict     -> takes one student's details and returns the prediction.

Run it with:   python app.py
"""

import json
import os
from pathlib import Path

import joblib
import pandas as pd
from flask import Flask, jsonify, request
from flask_cors import CORS

# ---------------------------------------------------------------------------
# 1. Setup
# ---------------------------------------------------------------------------
app = Flask(__name__)
CORS(app)  # lets the React frontend (a different address) call this API
app.json.sort_keys = False  # keep JSON fields in the order we write them

# Paths are built from this file's location, so nothing is hardcoded.
MODELS_FOLDER = Path(__file__).resolve().parent.parent / "models"

# Load the model one time only. It is NOT retrained for each request.
# The pipeline already contains feature engineering + preprocessing + model.
model = joblib.load(MODELS_FOLDER / "model_pipeline.joblib")

with open(MODELS_FOLDER / "model_info.json") as f:
    model_info = json.load(f)

# ---------------------------------------------------------------------------
# 2. Input rules: every field the model needs, with its allowed range
# ---------------------------------------------------------------------------
FIELD_RULES = {
    # field name:          (minimum, maximum)
    "daytime_attendance":  (0, 1),
    "age":                 (15, 80),
    "admission_grade":     (0, 200),
    "previous_grade":      (0, 200),
    "scholarship":         (0, 1),
    "tuition_paid":        (0, 1),
    "debtor":              (0, 1),
    "sem1_enrolled":       (0, 30),
    "sem1_approved":       (0, 30),
    "sem1_grade":          (0, 20),
    "sem2_enrolled":       (0, 30),
    "sem2_approved":       (0, 30),
    "sem2_grade":          (0, 20),
}

# Course codes used in the dataset
VALID_COURSES = [33, 171, 8014, 9003, 9070, 9085, 9119, 9130, 9147,
                 9238, 9254, 9500, 9556, 9670, 9773, 9853, 9991]


def validate(data):
    """Check the input. Returns (clean_values, list_of_error_messages)."""
    errors = []
    clean = {}

    # Course must be one of the known codes
    if data.get("course") in VALID_COURSES:
        clean["course"] = data["course"]
    else:
        errors.append("course is missing or is not a valid course code")

    # Every other field must be a number inside its range
    for field, (minimum, maximum) in FIELD_RULES.items():
        value = data.get(field)
        if value is None or value == "":
            errors.append(f"{field} is required")
            continue
        try:
            value = float(value)
        except (TypeError, ValueError):
            errors.append(f"{field} must be a number")
            continue
        if not minimum <= value <= maximum:
            errors.append(f"{field} must be between {minimum} and {maximum}")
            continue
        clean[field] = value

    # A student cannot pass more subjects than they enrolled in
    if not errors:
        for sem in ["sem1", "sem2"]:
            if clean[f"{sem}_approved"] > clean[f"{sem}_enrolled"]:
                errors.append(f"{sem}_approved cannot be more than {sem}_enrolled")

    return clean, errors


def risk_level(probability):
    """Turn the probability into a simple label."""
    if probability >= 0.65:
        return "High"
    if probability >= 0.35:
        return "Medium"
    return "Low"


# ---------------------------------------------------------------------------
# 3. Routes
# ---------------------------------------------------------------------------
@app.get("/health")
def health():
    return jsonify({
        "status": "ok",
        "model_loaded": model is not None,
        "model_version": model_info["model_version"],
    })


@app.get("/model-info")
def get_model_info():
    return jsonify(model_info)


@app.post("/predict")
def predict():
    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return jsonify({"error": "Send the student details as JSON"}), 400

    student, errors = validate(data)
    if errors:
        return jsonify({"error": "Invalid input", "details": errors}), 400

    # One-row table with the same column names used in training
    row = pd.DataFrame([student])

    probability = float(model.predict_proba(row)[0, 1])   # chance of dropout (0 to 1)
    will_drop_out = probability >= 0.5

    return jsonify({
        "prediction": "Dropout" if will_drop_out else "Not Dropout",
        "dropout_probability": round(probability, 4),
        # confidence = how sure the model is about the label it chose
        "confidence": round(probability if will_drop_out else 1 - probability, 4),
        "risk_level": risk_level(probability),
        "model_version": model_info["model_version"],
    })


# If anything unexpected goes wrong, still answer with JSON
@app.errorhandler(404)
def not_found(error):
    return jsonify({"error": "This address does not exist"}), 404


@app.errorhandler(500)
def server_error(error):
    return jsonify({"error": "Something went wrong on the server"}), 500


if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    app.run(host="0.0.0.0", port=port, debug=False)
