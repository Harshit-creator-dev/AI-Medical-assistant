"""
Disease Prediction ML module.
Uses the pre-trained disease_pipeline.pkl (TF-IDF + classifier).
"""

import os
import joblib
import re
import string
import nltk
from nltk.corpus import stopwords
from nltk.stem import WordNetLemmatizer

# Ensure required NLTK resources are available
nltk.download('stopwords', quiet=True)
nltk.download('wordnet', quiet=True)

from django.conf import settings

# Global model variable — loaded once at startup
_pipeline_artifacts = None

wl = WordNetLemmatizer()

non_removable_words = [
    "no", "not", "nor", "without","don't", "doesn't", "didn't", "isn't", "aren't",
    "wasn't", "weren't", "haven't", "hasn't", "hadn't",
    "before", "after", "during", "now", "again", "once",
    "if", "when", "while","more", "most", "few", "very", "only",
    "might", "could", "should"
]

stop = set(stopwords.words("english"))
final_stop_word = [w for w in stop if w not in non_removable_words]

def clean_symptom(text: str) -> str:
    text = text.lower()
    text = text.replace('\u2019', "'").replace('\u2018', "'")
    text = text.replace('\u2013', ' ').replace('\u2014', ' ')
    text = text.translate(str.maketrans('', '', string.punctuation))
    text = re.sub(r'\(([^)]*)\)', r'\1', text)
    text = ' '.join(text.split())
    words = text.split()
    words = [wl.lemmatize(w) for w in words if w not in final_stop_word]
    return " ".join(words)

def load_model():
    """Load the disease prediction pipeline from .pkl file."""
    global _pipeline_artifacts
    if _pipeline_artifacts is None:
        model_path = settings.DISEASE_MODEL_PATH
        if not os.path.exists(model_path):
            raise FileNotFoundError(
                f"Disease model not found at: {model_path}\n"
                "Make sure disease_pipeline.pkl is in the models/ folder."
            )
        _pipeline_artifacts = joblib.load(model_path)
        print(f"[SUCCESS] Disease model loaded from {model_path}")
    return _pipeline_artifacts

def predict_disease(current_symptoms, other_symptoms="", past_symptoms=""):
    """
    Predict the most likely disease from symptom text.
    """
    parts = [current_symptoms]
    if other_symptoms.strip():
        parts.append(other_symptoms)
    if past_symptoms.strip():
        parts.append(past_symptoms)
    combined_text = ' '.join(parts)

    cleaned = clean_symptom(combined_text)

    artifacts = load_model()
    tfidf = artifacts['tfidf']
    le = artifacts['le']
    model = artifacts['models']['logistic']
    
    test_vec = tfidf.transform([cleaned])
    pred_idx = model.predict(test_vec)[0]
    pred_name = le.classes_[pred_idx]
    
    return str(pred_name).title()
