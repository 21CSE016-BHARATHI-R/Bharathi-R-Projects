from django.db import models
from django.core.exceptions import ValidationError


class Book(models.Model):
    title = models.CharField(max_length=200)
    author = models.CharField(max_length=150)
    isbn = models.CharField(max_length=20, unique=True)
    category = models.CharField(max_length=100)
    description = models.TextField(blank=True)
    total_copies = models.PositiveIntegerField(default=1)
    available_copies = models.PositiveIntegerField(default=1)
    published_date = models.DateField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    image = models.ImageField(
        upload_to='book_images/',
        null=True,
        blank=True
    )

    def clean(self):
        if self.available_copies > self.total_copies:
            raise ValidationError({
                'available_copies': 'Available copies cannot exceed total copies.'
            })

    def __str__(self):
        return self.title