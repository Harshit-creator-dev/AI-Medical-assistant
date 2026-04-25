from django.urls import path
from . import views

urlpatterns = [
    # Authentication
    path('register/', views.register, name='register'),
    path('verify-otp/', views.verify_otp_view, name='verify_otp'),
    path('resend-otp/', views.resend_otp, name='resend_otp'),
    path('login/', views.login, name='login'),
    
    # ML Predictions
    path('predict-disease/', views.predict_disease_view, name='predict_disease'),
    path('predict-injury/', views.predict_injury_view, name='predict_injury'),
]
