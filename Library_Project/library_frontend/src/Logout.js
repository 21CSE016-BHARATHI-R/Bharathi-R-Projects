import { useNavigate } from 'react-router-dom';

function Logout() {

    const navigate = useNavigate();

    function handleLogout() {

        // Clear login details
        localStorage.removeItem('user');
        localStorage.removeItem('access');
        localStorage.removeItem('refresh');

        // Redirect to Login page
        navigate('/login', { replace: true });
    }

    return (
        <button
            type='button'
            className='logout-link'
            onClick={handleLogout}
        >
            Logout
        </button>
    );
}

export default Logout;