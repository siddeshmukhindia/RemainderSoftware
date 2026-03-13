from django.shortcuts import render

# Create your views here.
from datetime import date

from django.db.models import F, ExpressionWrapper, IntegerField
from django.db.models.functions import Cast
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework import generics, status
from rest_framework.parsers import MultiPartParser, FormParser

from .models import Document, DocumentCategory, DocumentType
from .serializers import ExpiringDocumentSerializer
from .serializers import DocumentCategorySerializer, DocumentTypeSerializer


class ExpiringDocumentsAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        today = date.today()

        queryset = (
            Document.objects
            .filter(is_active=True)
            .annotate(
                days_left=ExpressionWrapper(
                    Cast(F("expiry_date"), IntegerField()) -
                    Cast(today, IntegerField()),
                    output_field=IntegerField(),
                )
            )
            .filter(days_left__lte=60)
            .order_by("days_left")
        )

        serializer = ExpiringDocumentSerializer(
            queryset,
            many=True,
            context={"request": request}
        )
        return Response(serializer.data)


class DocumentsListAPIView(generics.ListCreateAPIView):
    """Return all active documents and allow creating new ones via POST."""
    permission_classes = [IsAuthenticated]
    serializer_class = ExpiringDocumentSerializer
    parser_classes = [MultiPartParser, FormParser]

    def get_queryset(self):
        return Document.objects.filter(is_active=True).order_by("expiry_date")

    def perform_create(self, serializer):
        serializer.save()

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        try:
            self.perform_create(serializer)
        except Exception as exc:
            import traceback
            traceback.print_exc()
            return Response({"detail": str(exc)}, status=status.HTTP_400_BAD_REQUEST)

        headers = self.get_success_headers(serializer.data)
        return Response(serializer.data, status=status.HTTP_201_CREATED, headers=headers)


class CategoriesListCreateAPIView(generics.ListCreateAPIView):
    permission_classes = [IsAuthenticated]
    serializer_class = DocumentCategorySerializer
    queryset = DocumentCategory.objects.all().order_by("name")

    def create(self, request, *args, **kwargs):
        # allow creating categories by name
        return super().create(request, *args, **kwargs)


class DocumentTypesListCreateAPIView(generics.ListCreateAPIView):
    """List or create document types. Accept optional `?category=` to filter."""
    permission_classes = [IsAuthenticated]
    serializer_class = DocumentTypeSerializer

    def get_queryset(self):
        qs = DocumentType.objects.all().order_by("name")
        cat = self.request.query_params.get("category")
        if cat:
            qs = qs.filter(category_id=cat)
        return qs

    def create(self, request, *args, **kwargs):
        return super().create(request, *args, **kwargs)
