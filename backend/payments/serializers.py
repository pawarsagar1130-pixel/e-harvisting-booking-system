from rest_framework import serializers
from .models import Payment

class PaymentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Payment
        fields = [
            'id', 'booking', 'razorpay_order_id', 'razorpay_payment_id',
            'amount', 'status', 'created_at'
        ]
        read_only_fields = ['razorpay_order_id', 'razorpay_payment_id', 'amount', 'status']

class OrderCreateSerializer(serializers.Serializer):
    booking_id = serializers.IntegerField()

class OrderVerifySerializer(serializers.Serializer):
    razorpay_order_id = serializers.CharField(max_length=100)
    razorpay_payment_id = serializers.CharField(max_length=100)
    razorpay_signature = serializers.CharField(max_length=255)
