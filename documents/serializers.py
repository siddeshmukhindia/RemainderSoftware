from rest_framework import serializers
from datetime import date
from .models import Document, DocumentCategory, DocumentType


class DocumentCategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = DocumentCategory
        fields = ["id", "name"]


class DocumentTypeSerializer(serializers.ModelSerializer):
    category = serializers.CharField(source="category.name", read_only=True)
    category_id = serializers.PrimaryKeyRelatedField(
        source="category", queryset=DocumentCategory.objects.all(), write_only=True
    )

    class Meta:
        model = DocumentType
        fields = ["id", "name", "category", "category_id"]


class ExpiringDocumentSerializer(serializers.ModelSerializer):
    days_left = serializers.SerializerMethodField()
    file_url = serializers.SerializerMethodField()
    category = serializers.CharField(source="category.name", read_only=True)
    document_type = serializers.CharField(source="document_type.name", read_only=True)
    # writeable relations for create
    category_id = serializers.PrimaryKeyRelatedField(
        source="category", queryset=DocumentCategory.objects.all(), write_only=True, required=False
    )
    document_type_id = serializers.PrimaryKeyRelatedField(
        source="document_type", queryset=DocumentType.objects.all(), write_only=True, required=False
    )
    file = serializers.FileField(write_only=True, required=False)
    uploaded_by = serializers.CharField(source="uploaded_by.username", read_only=True)

    class Meta:
        model = Document
        fields = [
            "id",
            "title",
            "category",
            "document_type",
            "category_id",
            "document_type_id",
            "file",
            "reference_id",
            "issue_date",
            "expiry_date",
            "uploaded_by",
            "days_left",
            "file_url",
        ]

    def get_days_left(self, obj):
        if not obj.expiry_date:
            return None

        today = date.today()
        return (obj.expiry_date - today).days  # ✅ THIS WAS WRONG / MISSING

    def get_file_url(self, obj):
        request = self.context.get("request")
        if obj.file:
            return request.build_absolute_uri(obj.file.url)
        return None

    def create(self, validated_data):
        request = self.context.get("request")
        # Pop file if present (it's already in validated_data)
        file = validated_data.pop("file", None)
        # Set uploaded_by from request user if available
        uploaded_by = getattr(request, "user", None)
        # Ensure required relations exist; provide sensible defaults if missing
        if "category" not in validated_data or validated_data.get("category") is None:
            cat, _ = DocumentCategory.objects.get_or_create(name="Uncategorized")
            validated_data["category"] = cat

        if "document_type" not in validated_data or validated_data.get("document_type") is None:
            # ensure a DocumentType exists under the chosen category
            dt, _ = DocumentType.objects.get_or_create(name="General", category=validated_data["category"])
            validated_data["document_type"] = dt

        doc = Document.objects.create(uploaded_by=uploaded_by, **validated_data)
        if file:
            doc.file.save(file.name, file, save=True)
        return doc
