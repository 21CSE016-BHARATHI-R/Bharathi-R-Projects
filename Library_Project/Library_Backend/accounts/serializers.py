from rest_framework import serializers
from django.contrib.auth.password_validation import validate_password
from .models import CustomUser
class UserRegistrationSerializer(serializers.ModelSerializer):
    password = serializers.CharField(
        write_only=True,
        min_length=8,
        validators=[validate_password]
    )
    class Meta:
        model = CustomUser
        fields = [
            'id',
            'username',
            'first_name',
            'last_name',
            'email',
            'password',
            'role',
            'phone',
            'address',
        ]

        extra_kwargs = {
            'id': {'read_only': True},
            'address': {'required': False, 'allow_blank': True},
        }

    # Role Validation
    def validate_role(self, value):

        if value != 'student':
            raise serializers.ValidationError(
                'Public Registration Is Allowed Only For Students!'
            )

        return value

    # Username Validation
    def validate_username(self, value):

        if CustomUser.objects.filter(username=value).exists():
            raise serializers.ValidationError(
                'This Username Already Exists!'
            )

        return value

    # Email Validation
    def validate_email(self, value):

        if CustomUser.objects.filter(email=value).exists():
            raise serializers.ValidationError(
                'This Email Already Exists!'
            )

        return value

    # Phone Validation
    def validate_phone(self, value):

        if CustomUser.objects.filter(phone=value).exists():
            raise serializers.ValidationError(
                'This Phone Number Already Exists!'
            )

        return value

    # Create User
    def create(self, validated_data):

        password = validated_data.pop('password')

        user = CustomUser(**validated_data)

        user.set_password(password)

        user.save()

        return user

class StudentListSerializers(serializers.ModelSerializer):
    class Meta:
        model=CustomUser
        fields=[
            'id',
            'username',
            'first_name',
            'last_name',
            'email',
            'phone',
            'address',
            'is_active',
            'created_at',
        ]
        read_only_fields=fields