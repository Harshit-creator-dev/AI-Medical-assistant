"""
API Views — All 5 endpoints for the AI Medical Assistant.
Kept simple and beginner-friendly.
"""

import json
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_http_methods
from django.contrib.auth.hashers import make_password, check_password

from .models import UserProfile
from .otp_utils import generate_otp, send_otp_email, store_otp, verify_otp

# Temporary storage for pending registrations (email → form data)
_pending_registrations = {}


# ─────────────────────────────────────────────
# 1. REGISTER — Step 1: Collect data, send OTP
# ─────────────────────────────────────────────
@csrf_exempt
@require_http_methods(["POST"])
def register(request):
    """
    Accepts user registration form data.
    Generates and sends OTP to email.
    Does NOT save to DB yet (waits for OTP verification).
    """
    try:
        data = json.loads(request.body)
    except json.JSONDecodeError:
        return JsonResponse({'error': 'Invalid JSON'}, status=400)

    # Validate required fields
    required = ['name', 'age', 'email', 'mobile', 'gender', 'height', 'weight', 'password']
    for field in required:
        if not data.get(field):
            return JsonResponse({'error': f'Field "{field}" is required.'}, status=400)

    email = data['email'].strip().lower()

    # Check if email already registered
    if UserProfile.objects.filter(email=email).exists():
        return JsonResponse({'error': 'Email already registered. Please login.'}, status=409)

    # Store pending registration
    _pending_registrations[email] = {
        'name': data['name'].strip(),
        'age': int(data['age']),
        'email': email,
        'mobile': data['mobile'].strip(),
        'gender': data['gender'].strip(),
        'height': float(data['height']),
        'weight': float(data['weight']),
        'medical_history': data.get('medical_history', ''),
        'password': make_password(data['password']),  # hash immediately
    }

    # Generate and send OTP
    otp = generate_otp()
    store_otp(email, otp)

    try:
        send_otp_email(email, otp)
    except Exception as e:
        # Remove pending on email failure
        _pending_registrations.pop(email, None)
        return JsonResponse({'error': f'Failed to send OTP email: {str(e)}'}, status=500)

    return JsonResponse({
        'message': f'OTP sent to {email}. Please verify to complete registration.',
        'email': email
    }, status=200)


# ─────────────────────────────────────────────
# 2. VERIFY OTP — Step 2: Confirm OTP, save user
# ─────────────────────────────────────────────
@csrf_exempt
@require_http_methods(["POST"])
def verify_otp_view(request):
    """
    Verifies the OTP and saves user to the database.
    """
    try:
        data = json.loads(request.body)
    except json.JSONDecodeError:
        return JsonResponse({'error': 'Invalid JSON'}, status=400)

    email = data.get('email', '').strip().lower()
    otp = data.get('otp', '').strip()

    if not email or not otp:
        return JsonResponse({'error': 'Email and OTP are required.'}, status=400)

    # Verify OTP
    is_valid, message = verify_otp(email, otp)
    if not is_valid:
        return JsonResponse({'error': message}, status=400)

    # Get pending registration data
    user_data = _pending_registrations.pop(email, None)
    if not user_data:
        return JsonResponse({'error': 'No pending registration found. Please register again.'}, status=400)

    # Save user to database
    try:
        user = UserProfile.objects.create(**user_data)
        return JsonResponse({
            'message': 'Registration successful! You can now login.',
            'user': {
                'id': user.id,
                'name': user.name,
                'email': user.email,
            }
        }, status=201)
    except Exception as e:
        return JsonResponse({'error': f'Failed to save user: {str(e)}'}, status=500)


# ─────────────────────────────────────────────
# 3. LOGIN
# ─────────────────────────────────────────────
@csrf_exempt
@require_http_methods(["POST"])
def login(request):
    """
    Authenticate user with email + password.
    Returns user info on success.
    """
    try:
        data = json.loads(request.body)
    except json.JSONDecodeError:
        return JsonResponse({'error': 'Invalid JSON'}, status=400)

    email = data.get('email', '').strip().lower()
    password = data.get('password', '')

    if not email or not password:
        return JsonResponse({'error': 'Email and password are required.'}, status=400)

    try:
        user = UserProfile.objects.get(email=email)
    except UserProfile.DoesNotExist:
        return JsonResponse({'error': 'Email not found. Please register first.'}, status=404)

    if not check_password(password, user.password):
        return JsonResponse({'error': 'Incorrect password.'}, status=401)

    return JsonResponse({
        'message': 'Login successful!',
        'user': {
            'id': user.id,
            'name': user.name,
            'email': user.email,
            'gender': user.gender,
            'age': user.age,
        }
    }, status=200)


# ─────────────────────────────────────────────
# 4. DISEASE PREDICTION
# ─────────────────────────────────────────────
@csrf_exempt
@require_http_methods(["POST"])
def predict_disease_view(request):
    """
    Predict disease from symptom text using the disease_pipeline.pkl.
    """
    try:
        data = json.loads(request.body)
    except json.JSONDecodeError:
        return JsonResponse({'error': 'Invalid JSON'}, status=400)

    current_symptoms = data.get('current_symptoms', '').strip()
    if not current_symptoms:
        return JsonResponse({'error': 'Please provide your symptoms.'}, status=400)

    other_symptoms = data.get('other_symptoms', '')
    past_symptoms = data.get('past_symptoms', '')

    try:
        from .disease_predictor import predict_disease
        predicted = predict_disease(current_symptoms, other_symptoms, past_symptoms)
        return JsonResponse({
            'predicted_disease': predicted,
            'message': f'Based on your symptoms, the predicted condition is: {predicted.title()}'
        }, status=200)
    except FileNotFoundError as e:
        return JsonResponse({'error': str(e)}, status=500)
    except Exception as e:
        return JsonResponse({'error': f'Prediction error: {str(e)}'}, status=500)


# ─────────────────────────────────────────────
# 5. BURN / INJURY PREDICTION
# ─────────────────────────────────────────────
@csrf_exempt
@require_http_methods(["POST"])
def predict_injury_view(request):
    """
    Classify burn/injury degree from uploaded image.
    """
    if 'image' not in request.FILES:
        return JsonResponse({'error': 'Please upload an injury image.'}, status=400)

    image_file = request.FILES['image']

    # Basic file validation
    allowed_types = ['image/jpeg', 'image/png', 'image/jpg', 'image/webp']
    if image_file.content_type not in allowed_types:
        return JsonResponse({'error': 'Only JPEG/PNG images are supported.'}, status=400)

    try:
        from .burn_predictor import predict_burn
        result = predict_burn(image_file)
        return JsonResponse({
            'label': result['label'],
            'confidence': result['confidence'],
            'message': f'Injury Analysis: {result["label"]} ({result["confidence"]}% confidence)'
        }, status=200)
    except Exception as e:
        return JsonResponse({'error': f'Prediction error: {str(e)}'}, status=500)


# ─────────────────────────────────────────────
# 6. RESEND OTP (bonus)
# ─────────────────────────────────────────────
@csrf_exempt
@require_http_methods(["POST"])
def resend_otp(request):
    """Resend OTP to the same email."""
    try:
        data = json.loads(request.body)
    except json.JSONDecodeError:
        return JsonResponse({'error': 'Invalid JSON'}, status=400)

    email = data.get('email', '').strip().lower()
    if not email:
        return JsonResponse({'error': 'Email is required.'}, status=400)

    if email not in _pending_registrations:
        return JsonResponse({'error': 'No pending registration for this email.'}, status=400)

    otp = generate_otp()
    store_otp(email, otp)

    try:
        send_otp_email(email, otp)
        return JsonResponse({'message': f'New OTP sent to {email}.'}, status=200)
    except Exception as e:
        return JsonResponse({'error': f'Failed to send OTP: {str(e)}'}, status=500)
