
from rest_framework import serializers
from .models import BorrowRecord


class BorrowRecordSerializer(serializers.ModelSerializer):

    student_details = serializers.SerializerMethodField()
    book_details = serializers.SerializerMethodField()

    class Meta:
        model = BorrowRecord
        fields = [
            'id',
            'student',
            'book',
            'student_details',
            'book_details',
            'borrow_date',
            'return_date',
            'status',
        ]

        read_only_fields = [
            'id',
            'student',
            'borrow_date',
            'return_date',
            'status',
        ]

    def get_student_details(self, obj):
        return {
            'id': obj.student.id,
            'username': obj.student.username,
            'email': obj.student.email,
        }

    def get_book_details(self, obj):
        request = self.context.get('request')

        image_url = None

        if obj.book.image:
            image_url = obj.book.image.url

            if request:
                image_url = request.build_absolute_uri(image_url)

        return {
            'id': obj.book.id,
            'title': obj.book.title,
            'author': obj.book.author,
            'isbn': obj.book.isbn,
            'image': image_url,
        }

    def validate_book(self, value):
        if value.available_copies <= 0:
            raise serializers.ValidationError(
                'This book is not available.'
            )

        return value
