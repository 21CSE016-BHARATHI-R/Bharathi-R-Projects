from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import AllowAny
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.exceptions import TokenError
from .serializers import UserRegistrationSerializer,StudentListSerializers
from .permissions import IsLibrarian,IsStudentOrLibrarian
from .models import CustomUser


# =====================================
# User Registration
# =====================================

class UserRegisterView(APIView):

    permission_classes = [AllowAny]

    def post(self, request):

        selected_role = request.data.get('role')

        # Public registration: Student only
        if selected_role != 'student':
            return Response({
                'message': 'Public Registration Is Allowed Only For Students!',
                'role': ['Please select Student role.']
            }, status=status.HTTP_400_BAD_REQUEST)

        serializer = UserRegistrationSerializer(
            data=request.data
        )

        if serializer.is_valid():

            user = serializer.save()

            return Response({
                'message': 'Student Registered Successfully!',
                'user': {
                    'id': user.id,
                    'username': user.username,
                    'first_name': user.first_name,
                    'last_name': user.last_name,
                    'email': user.email,
                    'role': user.role,
                    'phone': user.phone,
                    'address': user.address,
                }
            }, status=status.HTTP_201_CREATED)

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )


# =====================================
# User Login
# =====================================

class UserLoginView(APIView):

    permission_classes = [AllowAny]

    def post(self, request):

        email = request.data.get('email')
        password = request.data.get('password')

        if not email or not password:
            return Response({
                'message': 'Email and Password are Required!'
            }, status=status.HTTP_400_BAD_REQUEST)

        try:

            user = CustomUser.objects.get(
                email=email,
                is_active=True
            )

        except CustomUser.DoesNotExist:

            return Response({
                'message': 'Invalid Email or Password!'
            }, status=status.HTTP_401_UNAUTHORIZED)

        if not user.check_password(password):

            return Response({
                'message': 'Invalid Email or Password!'
            }, status=status.HTTP_401_UNAUTHORIZED)

        # Generate JWT Tokens
        refresh = RefreshToken()

        refresh['user_id'] = user.id
        refresh['role'] = user.role

        return Response({
            'message': 'Login Successfully!',
            'refresh': str(refresh),
            'access': str(refresh.access_token),
            'user': {
                'id': user.id,
                'username': user.username,
                'first_name': user.first_name,
                'last_name': user.last_name,
                'email': user.email,
                'role': user.role,
            }
        }, status=status.HTTP_200_OK)


# =====================================
# Custom User Refresh Token
# =====================================

class CustomTokenRefreshView(APIView):

    permission_classes = [AllowAny]

    def post(self, request):

        refresh_token = request.data.get('refresh')

        if not refresh_token:
            return Response({
                'message': 'Refresh Token Required!'
            }, status=status.HTTP_400_BAD_REQUEST)

        try:

            refresh = RefreshToken(refresh_token)

            user_id = refresh.get('user_id')
            token_role = refresh.get('role')

            if not user_id or not token_role:
                return Response({
                    'message': 'Invalid Refresh Token!'
                }, status=status.HTTP_401_UNAUTHORIZED)

            user = CustomUser.objects.get(
                id=user_id,
                is_active=True
            )

            # Verify token role with current database role
            if user.role != token_role:
                return Response({
                    'message': 'Invalid User Role!'
                }, status=status.HTTP_401_UNAUTHORIZED)

            return Response({
                'access': str(refresh.access_token)
            }, status=status.HTTP_200_OK)

        except (TokenError, CustomUser.DoesNotExist):

            return Response({
                'message': 'Invalid or Expired Refresh Token! Please Login Again.'
            }, status=status.HTTP_401_UNAUTHORIZED)

#View All Students(Librarian Only)
class ViewStudentView(APIView):
    permission_classes=[IsLibrarian]
    def get(self,request):
        students=CustomUser.objects.filter(role='student').order_by('created_at')
        serializer=StudentListSerializers(students,many=True)
        return Response({
            'message':'Students Retrived Successfully!',
            'total_Students':students.count(),
            'students':serializer.data
        },status=status.HTTP_200_OK)

#My Profile Students Or Librarian
class MyProfileView(APIView):
    permission_classes=[IsStudentOrLibrarian]
    def get(self,request):
        user=request.user
        return Response({
            'message':'Profile Retrived Successfully',
            'profile':{
                'id':user.id,
                'username':user.username,
                'first_name':user.first_name,
                'last_name':user.last_name,
                'email':user.email,
                'phone':user.phone,
                'address':user.address,
                'role':user.role,
                'is_active':user.is_active,
                'created_at':user.created_at,
            }
        },status=status.HTTP_200_OK)