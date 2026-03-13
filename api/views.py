from datetime import timedelta
from django.utils.timezone import now

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated

from documents.models import Document


class DashboardSummaryAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        today = now().date()

        return Response({
            "total_documents": Document.objects.count(),
            "expired_documents": Document.objects.filter(expiry_date__lt=today).count(),
            "expiring_in_15_days": Document.objects.filter(
                expiry_date__range=(today, today + timedelta(days=15))
            ).count(),
            "expiring_in_30_days": Document.objects.filter(
                expiry_date__range=(today, today + timedelta(days=30))
            ).count(),
            "expiring_in_60_days": Document.objects.filter(
                expiry_date__range=(today, today + timedelta(days=60))
            ).count(),
            "reminders_due_today": 0,
            "generated_on": today,
        })


class MeAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        user = request.user
        return Response({
            "id": user.id,
            "username": user.username,
            "is_staff": user.is_staff,
            "is_superuser": user.is_superuser,
        })
