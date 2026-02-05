from django.urls import path=
from rest_framework_simplejwt.views import (
    TokenRefreshView,
)
from .views import (
    CustomTokenObtainPairView,
    RegisterView,
    AttendanceCreateView,
    UserAttendanceListView,
    AdminAttendanceListView,
    AttendanceStatsView,
    UserProfileView
)

urlpatterns = [
    path('api/register/', RegisterView.as_view(), name='register'),
    path('api/login/', CustomTokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('api/token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('api/attendance/', AttendanceCreateView.as_view(), name='attendance-create'),
    path('api/my-attendance/', UserAttendanceListView.as_view(), name='my-attendance'),
    path('api/admin/attendance/', AdminAttendanceListView.as_view(), name='admin-attendance'),
    path('api/stats/', AttendanceStatsView.as_view(), name='attendance-stats'),
    path('api/profile/', UserProfileView.as_view(), name='user-profile'),
]
