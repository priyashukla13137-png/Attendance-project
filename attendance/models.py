from django.db import models
from django.contrib.auth.models import User


class Attendance(models.Model):
    STATUS_CHOICES = (
        ("Present", "Present"),
        ("Absent", "Absent"),
    )

    user = models.ForeignKey(User, on_delete=models.CASCADE)
    name = models.CharField(max_length=100)
    email = models.EmailField()

    status = models.CharField(max_length=10, choices=STATUS_CHOICES)

    latitude = models.CharField(max_length=50, blank=True, null=True)
    longitude = models.CharField(max_length=50, blank=True, null=True)

    date_time = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.name

