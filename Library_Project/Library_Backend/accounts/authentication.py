from rest_framework_simplejwt.authentication import JWTAuthentication
from rest_framework.exceptions import AuthenticationFailed
from .models import CustomUser

class CustomJWTAuthentication(JWTAuthentication):

    def get_user(self, validated_token):
        user_id = validated_token.get('user_id')

        if not user_id:
            raise AuthenticationFailed('Token Does Not Contain User ID!')

        try:
            user = CustomUser.objects.get(id=user_id)
        except CustomUser.DoesNotExist:
            raise AuthenticationFailed('User Not Found!')

        if not user.is_active:
            raise AuthenticationFailed('User Account Is Inactive!')

        token_role = validated_token.get('role')

        if not token_role or token_role != user.role:
            raise AuthenticationFailed('Invalid User Role!')

        return user
