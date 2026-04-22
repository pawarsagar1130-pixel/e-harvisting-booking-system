from rest_framework import serializers
from .models import Review, Notification
from users.serializers import UserSerializer

class ReviewSerializer(serializers.ModelSerializer):
    reviewer_details = UserSerializer(source='reviewer', read_only=True)

    class Meta:
        model = Review
        fields = ['id', 'booking', 'reviewer', 'reviewer_details', 'rating', 'comment', 'created_at']
        read_only_fields = ['reviewer']

    def validate_booking(self, value):
        if value.status != 'COMPLETED':
            raise serializers.ValidationError("Can only review completed bookings.")
        return value

class NotificationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Notification
        fields = ['id', 'title', 'message', 'is_read', 'created_at']
        read_only_fields = ['title', 'message', 'created_at']
