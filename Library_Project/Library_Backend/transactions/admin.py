from django.contrib import admin
from .models import BorrowRecord


@admin.register(BorrowRecord)
class BorrowRecordAdmin(admin.ModelAdmin):

    list_display = (
        'id',
        'student',
        'book',
        'borrow_date',
        'return_date',
        'status'
    )

    list_filter = (
        'status',
        'borrow_date',
        'return_date'
    )

    search_fields = (
        'student__username',
        'student__email',
        'book__title',
        'book__author'
    )

    readonly_fields = (
        'borrow_date',
    )

    ordering = ('-borrow_date',)