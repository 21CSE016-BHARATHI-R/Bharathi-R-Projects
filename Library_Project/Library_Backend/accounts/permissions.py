from rest_framework.permissions import BasePermission

class IsStudent(BasePermission):
    message = 'Only students can access this API.'

    def has_permission(self, request, view):
        return (
            request.user
            and request.user.is_authenticated
            and request.user.role == 'student'
        )


class IsLibrarian(BasePermission):
    message = 'Only librarians can access this API.'

    def has_permission(self, request, view):
        return (
            request.user
            and request.user.is_authenticated
            and request.user.role == 'librarian'
        )


class IsStudentOrLibrarian(BasePermission):
    message = 'Only students and librarians can access this API.'

    def has_permission(self, request, view):
        return (
            request.user
            and request.user.is_authenticated
            and request.user.role in ['student', 'librarian']
        )
