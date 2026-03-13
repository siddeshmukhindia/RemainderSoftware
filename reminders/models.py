from django.db import models
from documents.models import Document


class ReminderRule(models.Model):
    """
    Defines when reminders should trigger for a document.
    Example:
    - 30 days before expiry
    - 15 days before expiry
    """

    document = models.ForeignKey(
        Document,
        on_delete=models.CASCADE,
        related_name='reminder_rules'
    )

    days_before_expiry = models.PositiveIntegerField(
        help_text="Number of days before expiry to trigger reminder"
    )

    is_active = models.BooleanField(default=True)

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('document', 'days_before_expiry')
        ordering = ['days_before_expiry']

    def __str__(self):
        return f"{self.days_before_expiry} days before expiry"
