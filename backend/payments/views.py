from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
from django.conf import settings
from .serializers import OrderCreateSerializer, OrderVerifySerializer, PaymentSerializer
from .models import Payment
from bookings.models import Booking
import razorpay

client = razorpay.Client(auth=(settings.RAZORPAY_KEY_ID, settings.RAZORPAY_KEY_SECRET))

class CreateOrderView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        serializer = OrderCreateSerializer(data=request.data)
        if serializer.is_valid():
            booking_id = serializer.validated_data['booking_id']
            try:
                booking = Booking.objects.get(id=booking_id, farmer=request.user)
            except Booking.DoesNotExist:
                return Response({'error': 'Booking not found or you do not have permission.'}, status=status.HTTP_404_NOT_FOUND)
            
            # Create Razorpay Order
            amount_in_paise = int(booking.total_amount * 100)
            order_data = {
                'amount': amount_in_paise,
                'currency': 'INR',
                'payment_capture': '1'
            }
            try:
                razorpay_order = client.order.create(data=order_data)
                
                # Save Payment Info
                payment, created = Payment.objects.get_or_create(
                    booking=booking,
                    defaults={
                        'amount': booking.total_amount,
                        'razorpay_order_id': razorpay_order['id'],
                        'status': 'PENDING'
                    }
                )
                if not created:
                    payment.razorpay_order_id = razorpay_order['id']
                    payment.status = 'PENDING'
                    payment.save()

                return Response({
                    'order_id': razorpay_order['id'],
                    'amount': amount_in_paise,
                    'currency': 'INR',
                    'key': settings.RAZORPAY_KEY_ID,
                    'booking_id': booking.id
                })
            except Exception as e:
                return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class VerifySignatureView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        serializer = OrderVerifySerializer(data=request.data)
        if serializer.is_valid():
            try:
                # the dictionary keys must be exact match of razorpay expected param keys
                params_dict = {
                    'razorpay_order_id': serializer.validated_data['razorpay_order_id'],
                    'razorpay_payment_id': serializer.validated_data['razorpay_payment_id'],
                    'razorpay_signature': serializer.validated_data['razorpay_signature']
                }
                
                # verify the signature
                client.utility.verify_payment_signature(params_dict)
                
                # update the payment status
                payment = Payment.objects.get(razorpay_order_id=serializer.validated_data['razorpay_order_id'])
                payment.razorpay_payment_id = serializer.validated_data['razorpay_payment_id']
                payment.razorpay_signature = serializer.validated_data['razorpay_signature']
                payment.status = 'SUCCESS'
                payment.save()

                # update booking status
                booking = payment.booking
                booking.status = 'CONFIRMED'
                booking.save()

                return Response({'message': 'Payment successful and verified'})
            except razorpay.errors.SignatureVerificationError:
                return Response({'error': 'Invalid Signature'}, status=status.HTTP_400_BAD_REQUEST)
            except Payment.DoesNotExist:
                return Response({'error': 'Payment record not found'}, status=status.HTTP_404_NOT_FOUND)
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
