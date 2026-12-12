
from django.db import transaction
from django.utils import timezone

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAuthenticated

from accounts.permissions import IsStudent, IsLibrarian
from books.models import Book

from .models import BorrowRecord
from .serializers import BorrowRecordSerializer


# Student Borrow Book Request
class BorrowBookView(APIView):
    permission_classes = [IsAuthenticated, IsStudent]

    def post(self, request):

        serializer = BorrowRecordSerializer(
            data=request.data,
            context={'request': request}
        )

        if not serializer.is_valid():
            return Response(
                serializer.errors,
                status=status.HTTP_400_BAD_REQUEST
            )

        student = request.user
        requested_book = serializer.validated_data['book']

        try:
            with transaction.atomic():

                book = Book.objects.select_for_update().get(
                    id=requested_book.id
                )

                if book.available_copies <= 0:
                    return Response({
                        'message': 'This Book Is Not Available!'
                    }, status=status.HTTP_400_BAD_REQUEST)

                existing_request = BorrowRecord.objects.filter(
                    student=student,
                    book=book,
                    status__in=['Pending', 'Approved']
                ).exists()

                if existing_request:
                    return Response({
                        'message': 'You Already Have An Active Request For This Book!'
                    }, status=status.HTTP_400_BAD_REQUEST)

                borrow_record = serializer.save(
                    student=student,
                    book=book
                )

                return Response({
                    'message': 'Borrow Request Submitted Successfully!',
                    'borrow': BorrowRecordSerializer(
                        borrow_record,
                        context={'request': request}
                    ).data
                }, status=status.HTTP_201_CREATED)

        except Book.DoesNotExist:
            return Response({
                'message': 'Book Not Found!'
            }, status=status.HTTP_404_NOT_FOUND)


# Librarian View Borrow Requests
class BorrowRequestListView(APIView):
    permission_classes = [IsAuthenticated, IsLibrarian]

    def get(self, request):

        borrow_records = BorrowRecord.objects.filter(
            status='Pending'
        ).select_related(
            'student', 'book'
        ).order_by('-borrow_date')

        serializer = BorrowRecordSerializer(
            borrow_records,
            many=True,
            context={'request': request}
        )

        return Response({
            'message': 'Borrow Requests Retrieved Successfully!',
            'requests': serializer.data
        }, status=status.HTTP_200_OK)


# Librarian Approve / Reject Borrow Request
class BorrowRequestActionView(APIView):
    permission_classes = [IsAuthenticated, IsLibrarian]

    def put(self, request, borrow_id):

        action = request.data.get('action')

        if action not in ['approve', 'reject']:
            return Response({
                'message': 'Invalid Action! Use approve or reject.'
            }, status=status.HTTP_400_BAD_REQUEST)

        try:
            with transaction.atomic():

                borrow_record = BorrowRecord.objects.select_for_update().get(
                    id=borrow_id
                )

                if borrow_record.status != 'Pending':
                    return Response({
                        'message': 'This Request Is Already Processed!'
                    }, status=status.HTTP_400_BAD_REQUEST)

                if action == 'approve':

                    book = Book.objects.select_for_update().get(
                        id=borrow_record.book_id
                    )

                    if book.available_copies <= 0:
                        return Response({
                            'message': 'No Available Copies!'
                        }, status=status.HTTP_400_BAD_REQUEST)

                    book.available_copies -= 1
                    book.save(update_fields=['available_copies'])

                    borrow_record.status = 'Approved'
                    borrow_record.save(update_fields=['status'])

                    return Response({
                        'message': 'Borrow Request Approved Successfully!',
                        'available_copies': book.available_copies
                    }, status=status.HTTP_200_OK)

                borrow_record.status = 'Rejected'
                borrow_record.save(update_fields=['status'])

                return Response({
                    'message': 'Borrow Request Rejected Successfully!'
                }, status=status.HTTP_200_OK)

        except BorrowRecord.DoesNotExist:
            return Response({
                'message': 'Borrow Request Not Found!'
            }, status=status.HTTP_404_NOT_FOUND)

        except Book.DoesNotExist:
            return Response({
                'message': 'Book Not Found!'
            }, status=status.HTTP_404_NOT_FOUND)


# Student Borrow History - Own Records Only
class StudentBorrowHistoryView(APIView):
    permission_classes = [IsAuthenticated, IsStudent]

    def get(self, request, student_id):

        if student_id != request.user.id:
            return Response({
                'message': 'You Can Only View Your Own Borrow History!'
            }, status=status.HTTP_403_FORBIDDEN)

        borrow_records = BorrowRecord.objects.filter(
            student=request.user
        ).select_related(
            'student', 'book'
        ).order_by('-borrow_date')

        serializer = BorrowRecordSerializer(
            borrow_records,
            many=True,
            context={'request': request}
        )

        return Response({
            'message': 'Borrow History Retrieved Successfully!',
            'history': serializer.data
        }, status=status.HTTP_200_OK)


# Student Return Book - Own Approved Records Only
class ReturnBookView(APIView):
    permission_classes = [IsAuthenticated, IsStudent]

    def put(self, request, borrow_id):

        try:
            with transaction.atomic():

                borrow_record = BorrowRecord.objects.select_for_update().get(
                    id=borrow_id,
                    student=request.user
                )

                if borrow_record.status != 'Approved':
                    return Response({
                        'message': 'Only Your Approved Books Can Be Returned!'
                    }, status=status.HTTP_400_BAD_REQUEST)

                book = Book.objects.select_for_update().get(
                    id=borrow_record.book_id
                )

                if book.available_copies >= book.total_copies:
                    return Response({
                        'message': 'Book Copies Are Already At Maximum Availability!'
                    }, status=status.HTTP_400_BAD_REQUEST)

                book.available_copies += 1
                book.save(update_fields=['available_copies'])

                borrow_record.status = 'Returned'
                borrow_record.return_date = timezone.now().date()

                borrow_record.save(
                    update_fields=['status', 'return_date']
                )

                return Response({
                    'message': 'Book Returned Successfully!',
                    'available_copies': book.available_copies
                }, status=status.HTTP_200_OK)

        except BorrowRecord.DoesNotExist:
            return Response({
                'message': 'Borrow Record Not Found!'
            }, status=status.HTTP_404_NOT_FOUND)

        except Book.DoesNotExist:
            return Response({
                'message': 'Book Not Found!'
            }, status=status.HTTP_404_NOT_FOUND)


# Librarian View All Borrow Records
class AllBorrowRecordsView(APIView):
    permission_classes = [IsAuthenticated, IsLibrarian]

    def get(self, request):

        borrow_records = BorrowRecord.objects.select_related(
            'student', 'book'
        ).order_by('-borrow_date')

        serializer = BorrowRecordSerializer(
            borrow_records,
            many=True,
            context={'request': request}
        )

        return Response({
            'message': 'All Borrow Records Retrieved Successfully!',
            'records': serializer.data
        }, status=status.HTTP_200_OK)
