from django.urls import path
from .views import RegisterView, OTPRequestView, OTPVerifyView, DirectLoginView
from .admin_views import AdminDashboardStatsView

urlpatterns = [
    path('auth/register/', RegisterView.as_view(), name='register'),
    path('auth/login/', DirectLoginView.as_view(), name='direct-login'),
    path('auth/otp/request/', OTPRequestView.as_view(), name='otp-request'),
    path('auth/otp/verify/', OTPVerifyView.as_view(), name='otp-verify'),
    path('admin/dashboard/stats/', AdminDashboardStatsView.as_view(), name='admin-stats'),
]
