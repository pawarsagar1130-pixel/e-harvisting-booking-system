from django.db.models.signals import post_save
from django.dispatch import receiver
from bookings.models import Booking
from .models import Notification

@receiver(post_save, sender=Booking)
def create_booking_notification(sender, instance, created, **kwargs):
    if created:
        Notification.objects.create(
            user=instance.harvester.provider,
            title='New Booking Request',
            message=f'You have a new booking request for {instance.harvester.machine_name} from {instance.farmer.first_name}.'
        )
    else:
        # Status updates
        if instance.status == 'CONFIRMED':
            Notification.objects.create(
                user=instance.farmer,
                title='Booking Confirmed',
                message=f'Your booking for {instance.harvester.machine_name} has been confirmed.'
            )
        elif instance.status == 'REJECTED':
            Notification.objects.create(
                user=instance.farmer,
                title='Booking Rejected',
                message=f'Your booking for {instance.harvester.machine_name} was rejected.'
            )
        elif instance.status == 'CANCELLED':
            Notification.objects.create(
                user=instance.harvester.provider,
                title='Booking Cancelled',
                message=f'Booking for {instance.harvester.machine_name} was cancelled by {instance.farmer.first_name}.'
            )
