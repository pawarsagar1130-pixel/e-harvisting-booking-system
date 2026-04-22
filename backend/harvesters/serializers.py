from rest_framework import serializers
from .models import Harvester
from users.serializers import UserSerializer

class HarvesterSerializer(serializers.ModelSerializer):
    provider_details = UserSerializer(source='provider', read_only=True)
    
    class Meta:
        model = Harvester
        fields = [
            'id', 'provider', 'provider_details', 'machine_name', 
            'machine_type', 'supported_crops', 'price_per_hour', 'location_lat', 
            'location_lng', 'address', 'is_available', 
            'created_at', 'updated_at'
        ]
        read_only_fields = ['provider']
