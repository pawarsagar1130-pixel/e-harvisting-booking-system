from rest_framework import serializers
from .models import Booking
from harvesters.serializers import HarvesterSerializer
from users.serializers import UserSerializer

class BookingSerializer(serializers.ModelSerializer):
    farmer_details = UserSerializer(source='farmer', read_only=True)
    harvester_details = HarvesterSerializer(source='harvester', read_only=True)

    class Meta:
        model = Booking
        fields = [
            'id', 'farmer', 'farmer_details', 'harvester', 'harvester_details',
            'start_time', 'end_time', 'total_hours', 'total_amount', 
            'status', 'created_at', 'updated_at'
        ]
        read_only_fields = ['farmer', 'total_amount', 'status']

    def validate(self, data):
        if data['start_time'] >= data['end_time']:
            raise serializers.ValidationError("End time must be after start time.")
        
        # Check for overlaps
        harvester = data['harvester']
        overlapping_bookings = Booking.objects.filter(
            harvester=harvester,
            status__in=['PENDING', 'CONFIRMED'],
            start_time__lt=data['end_time'],
            end_time__gt=data['start_time']
        )

        if overlapping_bookings.exists():
            raise serializers.ValidationError("This harvester is already booked for the selected time.")
            
        return data

class BookingStatusUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Booking
        fields = ['status']
