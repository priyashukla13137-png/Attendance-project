from django.contrib.auth.models import User
import os
import uuid
from django.db import models
from django.utils import timezone

def selfie_upload_path(instance, filename):
    ext = filename.split('.')[-1]
    date_str = (instance.date_time or timezone.now()).strftime('%Y-%m-%d')
    new_filename = f"{instance.user.username}_{date_str}_{uuid.uuid4()}.{ext}"
    return os.path.join('selfies/', new_filename)

class Attendance(models.Model):
    STATUS_CHOICES = (
        ("Present", "Present"),
        ("Absent", "Absent"),
    )

    user = models.ForeignKey(User, on_delete=models.CASCADE)
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default="Present")
    latitude = models.DecimalField(max_digits=9, decimal_places=6, blank=True, null=True)
    longitude = models.DecimalField(max_digits=9, decimal_places=6, blank=True, null=True)
    selfie = models.ImageField(upload_to=selfie_upload_path, blank=True, null=True)
    date_time = models.DateTimeField(auto_now_add=True)

    def __str__(self):
       return f"{self.user.username} - {self.date_time.date()} - {self.status}"
