from rest_framework import serializers
from django.contrib.auth.models import User
from .models import Attendance

class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ('id', 'username', 'email', 'first_name', 'last_name', 'is_staff')

class AttendanceSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    
    class Meta:
        model = Attendance
        fields = ('id', 'user', 'status', 'latitude', 'longitude', 'selfie', 'date_time')
        read_only_fields = ('id', 'user', 'date_time')
