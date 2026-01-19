from django.shortcuts import render, redirect
from django.contrib.auth import authenticate, login, logout
from django.contrib.auth.models import User
from django.contrib.auth.decorators import login_required
from .models import Attendance
from datetime import date


def home(request):
    return render(request, "Auth/login.html")


def register_views(request):
    if request.method == "POST":
        name = request.POST['name']
        email = request.POST['email']
        password = request.POST['password']

        if User.objects.filter(username=email).exists():
            return render(request, "Auth/register.html", {
                "error": "Email already registered"
            })

        User.objects.create_user(
            username=email,
            email=email,
            password=password,
            first_name=name
        )
        return redirect('login')

    return render(request, "Auth/register.html")


def login_views(request):
    if request.method == "POST":
        email = request.POST['email']
        password = request.POST['password']

        user = authenticate(username=email, password=password)
        if user:
            login(request, user)
            return redirect('dashboard')

        return render(request, "Auth/login.html", {
            "error": "Invalid credentials"
        })

    return render(request, "Auth/login.html")


def logout_views(request):
    logout(request)
    return redirect('login')


@login_required
def dashboard(request):
    return render(request, "Layout/app.html", {
        "user": request.user
    })


@login_required
def mark_attendance(request):
    if request.method == "POST":
        if Attendance.objects.filter(user=request.user).exists():
            return redirect('dashboard')

        Attendance.objects.create(
            user=request.user,
            latitude=request.POST.get('latitude', ''),
            longitude=request.POST.get('longitude', '')
        )

    return redirect('dashboard')

from .models import Attendance
from django.utils import timezone
from django.contrib.auth.decorators import login_required


@login_required
def mark_attendance(request):
    if request.method == "POST":
        status = request.POST.get("status")
        lat = request.POST.get("latitude")
        lon = request.POST.get("longitude")

        Attendance.objects.create(
            user=request.user,
            email=request.user.email,
            status=status,
            latitude=lat,
            longitude=lon,
            date_time=timezone.now()
        )

        return redirect("dashboard")
    

@login_required
def my_attendance(request):
    records = Attendance.objects.filter(user=request.user)
    return render(request, "attendance/my_attendance.html", {"records": records})





