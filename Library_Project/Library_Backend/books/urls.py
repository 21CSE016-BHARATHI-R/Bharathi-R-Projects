from django.urls import path
from .views import BookCreateView, BookListView, BookUpdateView, BookDeleteView

urlpatterns = [
    path('add/', BookCreateView.as_view(), name='add-book'),
    path('get/', BookListView.as_view(), name='view-books'),
    path('update/<int:book_id>/', BookUpdateView.as_view(), name='update-book'),
    path('delete/<int:book_id>/', BookDeleteView.as_view(), name='delete-book'),
]
