from django.db import models
from django.contrib.auth import get_user_model

User = get_user_model()

class Harvester(models.Model):
    provider = models.ForeignKey(User, on_delete=models.CASCADE, related_name='harvesters')
    machine_name = models.CharField(max_length=255)
    machine_type = models.CharField(max_length=100)
    supported_crops = models.CharField(max_length=255, default='Wheat, Rice, Corn')
    price_per_hour = models.DecimalField(max_digits=10, decimal_places=2)
    location_lat = models.DecimalField(max_digits=10, decimal_places=8, null=True, blank=True)
    location_lng = models.DecimalField(max_digits=11, decimal_places=8, null=True, blank=True)
    address = models.TextField(null=True, blank=True)
    is_available = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.machine_name} - {self.provider.first_name}"
