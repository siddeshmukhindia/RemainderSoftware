from datetime import timedelta
from django.utils.timezone import now
from documents.models import Document
from reminders.models import ReminderRule


def get_expired_documents():
    """
    Returns documents already expired
    """
    today = now().date()
    return Document.objects.filter(
        expiry_date__lt=today,
        is_active=True
    )


def get_expiring_documents(days):
    """
    Returns documents expiring within `days`
    """
    today = now().date()
    target_date = today + timedelta(days=days)

    return Document.objects.filter(
        expiry_date__range=(today, target_date),
        is_active=True
    )


def get_due_reminders():
    """
    Returns reminders that should trigger TODAY
    """
    today = now().date()
    due_reminders = []

    rules = ReminderRule.objects.filter(is_active=True)

    for rule in rules:
        document = rule.document
        trigger_date = document.expiry_date - timedelta(
            days=rule.days_before_expiry
        )

        if trigger_date == today and document.is_active:
            due_reminders.append(rule)

    return due_reminders
