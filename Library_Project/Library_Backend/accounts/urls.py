from django.urls import path
from .views import UserRegisterView, UserLoginView, CustomTokenRefreshView,ViewStudentView,MyProfileView

urlpatterns = [
    path('register/', UserRegisterView.as_view(), name='register'),
    path('login/', UserLoginView.as_view(), name='login'),
    path('token/refresh/', CustomTokenRefreshView.as_view(), name='token_refresh'),
    path('students/',ViewStudentView.as_view(),name='view_students'),
    path('my-profile/', MyProfileView.as_view(), name='my_profile'),
]
