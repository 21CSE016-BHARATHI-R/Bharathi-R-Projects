from django.db import models
from accounts.models import CustomUser
from books.models import Book


class BorrowRecord(models.Model):

    STATUS_CHOICES = [
        ('Pending', 'Pending'),
        ('Approved', 'Approved'),
        ('Rejected', 'Rejected'),
        ('Returned', 'Returned'),
    ]

    student = models.ForeignKey(
        CustomUser,
        on_delete=models.CASCADE,
        related_name='borrow_records'
    )

    book = models.ForeignKey(
        Book,
        on_delete=models.PROTECT,
        related_name='borrow_records'
    )

    borrow_date = models.DateField(auto_now_add=True)

    return_date = models.DateField(
        null=True,
        blank=True
    )

    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='Pending'
    )

    def __str__(self):
        return f"{self.student.username} - {self.book.title}"