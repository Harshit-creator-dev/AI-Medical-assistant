"""
OTP Utility — adapted from models/otp system.py
Manages in-memory OTP storage with expiry.
"""

import secrets
import smtplib
from datetime import datetime, timedelta
from email.message import EmailMessage
from django.conf import settings

# In-memory OTP store: { email: { 'otp': '123456', 'expiry': datetime } }
_otp_store = {}

OTP_EXPIRY_MINUTES = 10


def generate_otp():
    """Generate a secure 6-digit OTP."""
    return str(secrets.randbelow(1000000)).zfill(6)


def send_otp_email(email, otp):
    """Send OTP to user's email using Gmail SMTP."""
    msg = EmailMessage()
    msg['Subject'] = 'Your OTP — AI Medical Assistant'
    msg['From'] = settings.EMAIL_HOST_USER
    msg['To'] = email
    msg.set_content(
        f"""Hello,

Your One-Time Password (OTP) for AI Medical Assistant registration is:

  {otp}

This OTP is valid for {OTP_EXPIRY_MINUTES} minutes.

If you did not request this, please ignore this email.

— AI Medical Assistant Team
"""
    )
    with smtplib.SMTP('smtp.gmail.com', 587) as server:
        server.starttls()
        server.login(settings.EMAIL_HOST_USER, settings.EMAIL_HOST_PASSWORD)
        server.send_message(msg)


def store_otp(email, otp):
    """Store OTP with expiry timestamp."""
    _otp_store[email] = {
        'otp': otp,
        'expiry': datetime.now() + timedelta(minutes=OTP_EXPIRY_MINUTES)
    }


def verify_otp(email, user_otp):
    """
    Verify OTP for a given email.
    Returns (True, 'ok') if valid, or (False, reason) if not.
    """
    record = _otp_store.get(email)
    if not record:
        return False, 'OTP not found. Please request a new one.'
    if datetime.now() > record['expiry']:
        del _otp_store[email]
        return False, 'OTP has expired. Please request a new one.'
    if record['otp'] != user_otp:
        return False, 'Invalid OTP.'
    # Clear after successful verification
    del _otp_store[email]
    return True, 'ok'
