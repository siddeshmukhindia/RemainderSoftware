from django.utils.timezone import now
from documents.models import Document
from reminders.services import (
    get_expired_documents,
    get_expiring_documents,
    get_due_reminders,
)


def get_dashboard_summary():
    """
    Returns a dictionary with all dashboard metrics
    """

    today = now().date()

    summary = {
        "total_documents": Document.objects.filter(is_active=True).count(),
        "expired_documents": get_expired_documents().count(),
        "expiring_in_15_days": get_expiring_documents(15).count(),
        "expiring_in_30_days": get_expiring_documents(30).count(),
        "expiring_in_60_days": get_expiring_documents(60).count(),
        "reminders_due_today": len(get_due_reminders()),
        "generated_on": today,
    }

    return summary
