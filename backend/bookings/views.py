from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import Booking
from .serializers import BookingSerializer, BookingStatusUpdateSerializer
from decimal import Decimal

class IsOwnerOrHarvesterProvider(permissions.BasePermission):
    def has_object_permission(self, request, view, obj):
        if request.user.role == 'ADMIN':
            return True
        return obj.farmer == request.user or obj.harvester.provider == request.user

class BookingViewSet(viewsets.ModelViewSet):
    serializer_class = BookingSerializer
    permission_classes = [permissions.IsAuthenticated, IsOwnerOrHarvesterProvider]

    def get_queryset(self):
        user = self.request.user
        if user.role == 'ADMIN':
            return Booking.objects.all().order_by('-created_at')
        elif user.role == 'PROVIDER':
            return Booking.objects.filter(harvester__provider=user).order_by('-created_at')
        else:
            return Booking.objects.filter(farmer=user).order_by('-created_at')

    def perform_create(self, serializer):
        harvester = serializer.validated_data['harvester']
        total_hours = serializer.validated_data['total_hours']
        total_amount = Decimal(total_hours) * harvester.price_per_hour
        serializer.save(farmer=self.request.user, total_amount=total_amount)

    @action(detail=True, methods=['patch'], permission_classes=[permissions.IsAuthenticated])
    def update_status(self, request, pk=None):
        booking = self.get_object()
        user = request.user
        new_status = request.data.get('status')

        if not new_status:
            return Response({'error': 'Status is required'}, status=status.HTTP_400_BAD_REQUEST)

        # Basic role-based state machine
        if user.role == 'PROVIDER' and booking.harvester.provider == user:
            if new_status not in ['CONFIRMED', 'REJECTED', 'COMPLETED']:
                return Response({'error': 'Invalid status update for provider'}, status=status.HTTP_400_BAD_REQUEST)
        elif user.role == 'FARMER' and booking.farmer == user:
            if new_status not in ['CANCELLED']:
                return Response({'error': 'Invalid status update for farmer'}, status=status.HTTP_400_BAD_REQUEST)
        elif user.role != 'ADMIN':
            return Response({'error': 'Permission denied'}, status=status.HTTP_403_FORBIDDEN)

        serializer = BookingStatusUpdateSerializer(booking, data={'status': new_status}, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(BookingSerializer(booking).data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
