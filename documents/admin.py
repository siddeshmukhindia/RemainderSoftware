from django.contrib import admin
from .models import DocumentCategory, DocumentType, Document
from reminders.models import ReminderRule


class ReminderRuleInline(admin.TabularInline):
    model = ReminderRule
    extra = 1
    min_num = 1
    fields = ('days_before_expiry', 'is_active')
    ordering = ('days_before_expiry',)


@admin.register(Document)
class DocumentAdmin(admin.ModelAdmin):
    list_display = (
        'title',
        'document_type',
        'reference_id',
        'expiry_date',
        'is_active',
    )

    list_filter = (
        'document_type',
        'expiry_date',
        'is_active',
    )

    search_fields = (
        'title',
        'reference_id',
    )

    inlines = [ReminderRuleInline]


admin.site.register(DocumentCategory)
admin.site.register(DocumentType)
