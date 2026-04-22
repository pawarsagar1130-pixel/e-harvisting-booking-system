from django.db import models
from django.contrib.auth import get_user_model
from harvesters.models import Harvester

User = get_user_model()

class Booking(models.Model):
    STATUS_CHOICES = [
        ('PENDING', 'Pending'),
        ('CONFIRMED', 'Confirmed'),
        ('COMPLETED', 'Completed'),
        ('CANCELLED', 'Cancelled'),
        ('REJECTED', 'Rejected'),
    ]

    farmer = models.ForeignKey(User, on_delete=models.RESTRICT, related_name='bookings_as_farmer')
    harvester = models.ForeignKey(Harvester, on_delete=models.RESTRICT, related_name='bookings')
    start_time = models.DateTimeField()
    end_time = models.DateTimeField()
    total_hours = models.DecimalField(max_digits=5, decimal_places=2)
    total_amount = models.DecimalField(max_digits=10, decimal_places=2)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='PENDING')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"Booking {self.id} - {self.harvester.machine_name} by {self.farmer.first_name}"
