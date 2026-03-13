from django.urls import path
from .views import (
    ExpiringDocumentsAPIView,
    DocumentsListAPIView,
    CategoriesListCreateAPIView,
    DocumentTypesListCreateAPIView,
)

urlpatterns = [
    path("", DocumentsListAPIView.as_view()),
    path("expiring/", ExpiringDocumentsAPIView.as_view()),
    path("categories/", CategoriesListCreateAPIView.as_view()),
    path("types/", DocumentTypesListCreateAPIView.as_view()),
]
