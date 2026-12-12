from rest_framework import serializers
from .models import Book
from transactions.models import BorrowRecord


class BookSerializer(serializers.ModelSerializer):

    class Meta:
        model = Book
        fields = '__all__'

    def validate(self, data):

        total_copies = data.get(
            'total_copies',
            self.instance.total_copies if self.instance else 1
        )

        available_copies = data.get(
            'available_copies',
            self.instance.available_copies if self.instance else 1
        )

        if available_copies > total_copies:
            raise serializers.ValidationError({
                'available_copies':
                'Available copies cannot exceed total copies.'
            })

        if self.instance:

            borrowed_copies = BorrowRecord.objects.filter(
                book=self.instance,
                status='Approved'
            ).count()

            if total_copies < borrowed_copies + available_copies:
                raise serializers.ValidationError({
                    'total_copies':
                    f'Total copies cannot be less than '
                    f'borrowed copies plus available copies '
                    f'({borrowed_copies + available_copies}).'
                })

        return data
