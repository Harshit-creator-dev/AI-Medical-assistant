
# 🏥 AI Medical Assistant

A full-stack AI Medical Assistant with:
- **Django** REST API backend
- **React** (Vite) frontend
- **MySQL** database
- **Disease Prediction** using NLP pipeline (disease_pipeline.pkl)
- **Burn Injury Classification** using MobileNetV2 deep learning

---

## 📁 Project Structure

```
AI project/
├── models/
│   ├── otp system.py          ← original OTP script (reference)
│   ├── disease_pipeline.pkl   ← pre-trained disease model
│   ├── disease_prediction.ipynb
│   ├── burn_injury_detection.ipynb
│   └── dataset/               ← burn injury images (train/ test/)
│
├── backend/                   ← Django project
│   ├── manage.py
│   ├── medical_assistant/
│   │   ├── settings.py
│   │   └── urls.py
│   └── api/
│       ├── models.py          ← UserProfile model
│       ├── views.py           ← 5 API endpoints
│       ├── urls.py
│       ├── otp_utils.py       ← OTP generation + email
│       ├── disease_predictor.py
│       └── burn_predictor.py
│
└── frontend/                  ← React + Vite
    └── src/
        ├── App.jsx
        ├── index.css
        ├── components/
        │   ├── Navbar.jsx
        │   └── Spinner.jsx
        └── pages/
            ├── Home.jsx
            ├── Register.jsx
            ├── OTPVerify.jsx
            ├── Login.jsx
            ├── Dashboard.jsx
            ├── DiseasePrediction.jsx
            └── InjuryPrediction.jsx
```

---

## 🚀 How to Run

### Prerequisites
- Python 3.10+
- Node.js 18+
- MySQL (root / skumar@321)
- `disease_pipeline.pkl` in `models/` folder

### Step 1 — Start Django Backend

Open a terminal and run:

```powershell
cd "c:\Users\Harshit\Desktop\AI project\backend"
python manage.py runserver
```

Backend runs at: **http://localhost:8000/**

### Step 2 — Start React Frontend

Open a **second** terminal and run:

```powershell
cd "c:\Users\Harshit\Desktop\AI project\frontend"
npm run dev
```

Frontend runs at: **http://localhost:5173/**

---

## 🔌 API Endpoints

| Method | URL | Description |
|--------|-----|-------------|
| POST | `/api/register/` | Register user, send OTP |
| POST | `/api/verify-otp/` | Verify OTP, save user |
| POST | `/api/resend-otp/` | Resend OTP |
| POST | `/api/login/` | Login with email+password |
| POST | `/api/predict-disease/` | Predict disease from symptoms |
| POST | `/api/predict-injury/` | Classify injury from image |

---

## 🤖 ML Models

### Disease Prediction
- Input: Natural language symptom description
- Model: `models/disease_pipeline.pkl` (TF-IDF vectorizer + classifier)
- **Prerequisite**: This file must exist. Train using `disease_prediction.ipynb` if missing.

### Burn Injury Classification
- Input: Image file (JPEG/PNG)
- Model: MobileNetV2 transfer learning
- **First run**: Will auto-train on `models/dataset/train/` (takes ~5 min)
- Subsequent runs: Loads from `models/burn_model.h5` (fast)

---

## ⚠️ Notes

1. **OTP Email**: Uses Gmail SMTP. Make sure the Gmail account has 2FA and an App Password set.
2. **TensorFlow**: For injury prediction, TensorFlow must be installed:
   ```
   pip install tensorflow
   ```
3. **Disease model**: Requires `disease_pipeline.pkl` in the `models/` folder.
4. **Medical Disclaimer**: This is for educational purposes only. Not a substitute for professional medical advice.
=======
# AI-Medical-assistant
Medical Assistant which can can understand the human language and preprocess it and predict the disease by visualizing the symtoms and further questioning like a doctor, not only prediction but also check the severity level and give the suggestions or solutions on base of disease and its severity level.
