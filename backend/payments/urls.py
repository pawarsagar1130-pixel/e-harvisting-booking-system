from django.urls import path
from .views import CreateOrderView, VerifySignatureView

urlpatterns = [
    path('payments/create-order/', CreateOrderView.as_view(), name='create-order'),
    path('payments/verify-signature/', VerifySignatureView.as_view(), name='verify-signature'),
]
