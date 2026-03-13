from django.urls import path
from rest_framework_simplejwt.views import (
    TokenObtainPairView,
    TokenRefreshView,
)

from .views import DashboardSummaryAPIView, MeAPIView

urlpatterns = [
    path("token/", TokenObtainPairView.as_view()),
    path("token/refresh/", TokenRefreshView.as_view()),

    path("dashboard/summary/", DashboardSummaryAPIView.as_view()),
    path("me/", MeAPIView.as_view()),
]
