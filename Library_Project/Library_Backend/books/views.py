
from django.db import transaction
from django.db.models.deletion import ProtectedError

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.parsers import MultiPartParser, FormParser
from rest_framework.permissions import IsAuthenticated

from accounts.permissions import IsLibrarian, IsStudentOrLibrarian
from .models import Book
from .serializers import BookSerializer


# Add Book - Librarian Only
class BookCreateView(APIView):
    parser_classes = [MultiPartParser, FormParser]
    permission_classes = [IsAuthenticated, IsLibrarian]

    def post(self, request):

        serializer = BookSerializer(data=request.data)

        if serializer.is_valid():
            serializer.save()

            return Response({
                'message': 'Book Added Successfully!',
                'book': serializer.data
            }, status=status.HTTP_201_CREATED)

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )


# View All Books - Student and Librarian
class BookListView(APIView):
    permission_classes = [IsAuthenticated, IsStudentOrLibrarian]

    def get(self, request):

        books = Book.objects.all().order_by('-created_at')

        serializer = BookSerializer(
            books,
            many=True,
            context={'request': request}
        )

        return Response({
            'message': 'Books Retrieved Successfully!',
            'books': serializer.data
        }, status=status.HTTP_200_OK)


# Update Book - Librarian Only
class BookUpdateView(APIView):
    parser_classes = [MultiPartParser, FormParser]
    permission_classes = [IsAuthenticated, IsLibrarian]

    def put(self, request, book_id):

        try:
            with transaction.atomic():

                book = Book.objects.select_for_update().get(
                    id=book_id
                )

                serializer = BookSerializer(
                    book,
                    data=request.data,
                    partial=True,
                    context={'request': request}
                )

                if serializer.is_valid():

                    serializer.save()

                    return Response({
                        'message': 'Book Updated Successfully!',
                        'book': serializer.data
                    }, status=status.HTTP_200_OK)

                return Response(
                    serializer.errors,
                    status=status.HTTP_400_BAD_REQUEST
                )

        except Book.DoesNotExist:
            return Response({
                'message': 'Book Not Found!'
            }, status=status.HTTP_404_NOT_FOUND)


# Delete Book - Librarian Only
class BookDeleteView(APIView):
    permission_classes = [IsAuthenticated, IsLibrarian]

    def delete(self, request, book_id):

        try:
            book = Book.objects.get(id=book_id)

        except Book.DoesNotExist:
            return Response({
                'message': 'Book Not Found!'
            }, status=status.HTTP_404_NOT_FOUND)

        try:
            book.delete()

        except ProtectedError:
            return Response({
                'message': 'This Book Cannot Be Deleted Because Borrowing Records Exist!'
            }, status=status.HTTP_400_BAD_REQUEST)

        return Response({
            'message': 'Book Deleted Successfully!'
        }, status=status.HTTP_200_OK)
