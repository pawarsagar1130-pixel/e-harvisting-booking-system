from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
from bookings.models import Booking
from users.models import User
from django.db.models import Sum

class AdminDashboardStatsView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if request.user.role != 'ADMIN':
            return Response({'error': 'Admin permissions required'}, status=status.HTTP_403_FORBIDDEN)
        
        total_users = User.objects.count()
        total_farmers = User.objects.filter(role='FARMER').count()
        total_providers = User.objects.filter(role='PROVIDER').count()
        
        total_bookings = Booking.objects.count()
        confirmed_bookings = Booking.objects.filter(status='CONFIRMED').count()
        
        # Calculate revenue from completed or confirmed bookings
        revenue_obj = Booking.objects.filter(status__in=['CONFIRMED', 'COMPLETED']).aggregate(Sum('total_amount'))
        total_revenue = revenue_obj['total_amount__sum'] or 0

        return Response({
            'total_users': total_users,
            'total_farmers': total_farmers,
            'total_providers': total_providers,
            'total_bookings': total_bookings,
            'confirmed_bookings': confirmed_bookings,
            'total_revenue': float(total_revenue)
        })
