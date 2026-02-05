from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.views import TokenObtainPairView
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from django.contrib.auth import authenticate
from django.contrib.auth.models import User
from .models import Attendance
from .serializers import AttendanceSerializer, UserSerializer
from django.utils import timezone
from datetime import timedelta

class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    def validate(self, attrs):
        username_or_email = attrs.get('username')
        password = attrs.get('password')

        if username_or_email and password:
            # Check if user exists with this email
            user_by_email = User.objects.filter(email=username_or_email).first()
            if user_by_email:
                # If found by email, use that user's actual username for authentication
                attrs['username'] = user_by_email.username
            
        return super().validate(attrs)

class CustomTokenObtainPairView(TokenObtainPairView):
    serializer_class = CustomTokenObtainPairSerializer

class RegisterView(APIView):
    permission_classes = (permissions.AllowAny,)

    def post(self, request):
        username = request.data.get('email')
        email = request.data.get('email')
        password = request.data.get('password')
        name = request.data.get('name')

        if User.objects.filter(username=username).exists():
            return Response({'error': 'User already exists'}, status=status.HTTP_400_BAD_REQUEST)

        user = User.objects.create_user(username=username, email=email, password=password, first_name=name)
        return Response({'message': 'User created successfully'}, status=status.HTTP_201_CREATED)

class AttendanceCreateView(generics.CreateAPIView):
    permission_classes = (permissions.IsAuthenticated,)
    serializer_class = AttendanceSerializer

    def perform_create(self, serializer):
        user = self.request.user
        today = timezone.now().date()
        if Attendance.objects.filter(user=user, date_time__date=today).exists():
            from rest_framework.exceptions import ValidationError
            raise ValidationError({"error": "Attendance already marked for today"})
        serializer.save(user=user)

class UserAttendanceListView(generics.ListAPIView):
    permission_classes = (permissions.IsAuthenticated,)
    serializer_class = AttendanceSerializer

    def get_queryset(self):
        return Attendance.objects.filter(user=self.request.user).order_by('-date_time')

class AdminAttendanceListView(generics.ListAPIView):
    permission_classes = (permissions.IsAdminUser,)
    serializer_class = AttendanceSerializer
    queryset = Attendance.objects.all().order_by('-date_time')

class AttendanceStatsView(APIView):
    permission_classes = (permissions.IsAuthenticated,)

    def get(self, request):
        user = request.user
        last_30_days = timezone.now() - timedelta(days=30)
        attendances = Attendance.objects.filter(user=user, date_time__gte=last_30_days)
        
        present = attendances.filter(status='Present').count()
        absent = attendances.filter(status='Absent').count()
        
        return Response({
            'present': present,
            'absent': absent,
            'total': present + absent
        })

class UserProfileView(APIView):
    permission_classes = (permissions.IsAuthenticated,)

    def get(self, request):
        serializer = UserSerializer(request.user)
        return Response(serializer.data)
