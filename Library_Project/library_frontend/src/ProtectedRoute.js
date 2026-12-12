import { Navigate } from 'react-router-dom';

function ProtectedRoute({ children, allowedRoles = [] }) {

    let user = null;

    const accessToken = localStorage.getItem('access');
    const refreshToken = localStorage.getItem('refresh');

    try {
        user = JSON.parse(localStorage.getItem('user') || 'null');
    } catch {
        localStorage.removeItem('user');
        localStorage.removeItem('access');
        localStorage.removeItem('refresh');
    }

    // Check login details
    if (!user || !accessToken || !refreshToken) {
        localStorage.removeItem('user');
        localStorage.removeItem('access');
        localStorage.removeItem('refresh');

        return <Navigate to='/login' replace />;
    }

    // Check user role
    if (!allowedRoles.includes(user.role)) {
        if (user.role === 'student') {
            return <Navigate to='/student-dashboard' replace />;
        }

        if (user.role === 'librarian') {
            return <Navigate to='/librarian-dashboard' replace />;
        }

        return <Navigate to='/login' replace />;
    }

    return children;
}

export default ProtectedRoute;