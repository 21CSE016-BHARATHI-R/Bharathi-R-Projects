
from django.urls import path
from .views import (
    BorrowBookView,
    BorrowRequestListView,
    BorrowRequestActionView,
    StudentBorrowHistoryView,
    ReturnBookView,
    AllBorrowRecordsView
)

urlpatterns = [
    path('borrow/', BorrowBookView.as_view(), name='borrow-book'),
    path('requests/', BorrowRequestListView.as_view(), name='borrow-requests'),
    path('request-action/<int:borrow_id>/', BorrowRequestActionView.as_view(), name='borrow-request-action'),
    path('history/<int:student_id>/', StudentBorrowHistoryView.as_view(), name='student-borrow-history'),
    path('return/<int:borrow_id>/', ReturnBookView.as_view(), name='return-book'),
    path('all-records/', AllBorrowRecordsView.as_view(), name='all-borrow-records'),
]
