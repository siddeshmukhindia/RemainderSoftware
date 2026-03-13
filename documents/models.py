import os
from django.db import models
from django.contrib.auth.models import User
from django.utils.text import slugify



def document_upload_path(instance, filename):
    """
    Final folder structure:

    media/documents/<Category>/<DocumentType>/<Title>/<original_filename>

    Example:
    media/documents/vehicle/insurance/tata-safari/Final%20Cowork%20Agreement.docx
    """

    # Safe folder names
    category_folder = slugify(instance.category.name)
    doc_type_folder = slugify(instance.document_type.name)
    title_folder = slugify(instance.title)

    # keep original filename (safe)
    safe_filename = filename

    return os.path.join(
        'documents',
        category_folder,
        doc_type_folder,
        title_folder,
        safe_filename,
    )


class DocumentCategory(models.Model):
    """
    Example:
    - Vehicle
    - Loan
    - Legal
    """
    name = models.CharField(max_length=100, unique=True)

    def __str__(self):
        return self.name


class DocumentType(models.Model):
    """
    Example:
    - Insurance
    - PUC
    - RC
    """
    category = models.ForeignKey(DocumentCategory, on_delete=models.CASCADE)
    name = models.CharField(max_length=100)

    def __str__(self):
        return f"{self.category.name} - {self.name}"


class Document(models.Model):
    """
    Core document table
    """

    category = models.ForeignKey(DocumentCategory, on_delete=models.PROTECT)
    document_type = models.ForeignKey(DocumentType, on_delete=models.PROTECT)

    title = models.CharField(max_length=200)

    reference_id = models.CharField(
        max_length=100,
        help_text="Vehicle number / Loan ID / Any identifier"
    )

    issue_date = models.DateField()
    expiry_date = models.DateField()

    file = models.FileField(upload_to=document_upload_path)

    uploaded_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True)
    uploaded_at = models.DateTimeField(auto_now_add=True)

    is_active = models.BooleanField(default=True)

    def __str__(self):
        return f"{self.title} ({self.reference_id})"

