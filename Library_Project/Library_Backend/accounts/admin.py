from django.contrib import admin
from .models import CustomUser
@admin.register(CustomUser)
class CustomUserAdmin(admin.ModelAdmin):
    list_display = (
        'id',
        'username',
        'first_name',
        'last_name',
        'email',
        'role',
        'phone',
        'is_active',
        'created_at',
    )
    list_filter = (
        'role',
        'is_active',
        'created_at',
    )
    search_fields = (
        'username',
        'first_name',
        'last_name',
        'email',
        'phone',
    )
    readonly_fields = ('created_at',)
    ordering = ('-created_at',)
