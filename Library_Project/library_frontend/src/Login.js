import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import './Login.css';
import { Link, useNavigate } from 'react-router-dom';

function Login() {

    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        email: '',
        password: ''
    });

    const [message, setMessage] = useState('');
    const [user, setUser] = useState(null);
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);


    // Handle Input Changes
    function handleChange(e) {

        const { name, value } = e.target;

        setFormData({
            ...formData,
            [name]: value
        });
    }


    // Handle Login
    async function handleSubmit(e) {

        e.preventDefault();

        setMessage('');
        setUser(null);
        setLoading(true);

        try {

            const response = await fetch(
                'http://127.0.0.1:8000/api/accounts/login/',
                {
                    method: 'POST',

                    headers: {
                        'Content-Type': 'application/json'
                    },

                    body: JSON.stringify(formData)
                }
            );

            const data = await response.json();


            if (!response.ok) {

                setMessage(
                    data.message ||
                    data.detail ||
                    'Login Failed! Please Check Your Email And Password.'
                );

                return;
            }


            // Validate Login Response
            if (
                !data.user ||
                !data.access ||
                !data.refresh
            ) {

                setMessage('Invalid Login Response!');

                return;
            }


            // Validate User Role
            if (
                data.user.role !== 'student' &&
                data.user.role !== 'librarian'
            ) {

                setMessage('Invalid User Role!');

                return;
            }


            // Clear Previous Session
            localStorage.removeItem('user');
            localStorage.removeItem('access');
            localStorage.removeItem('refresh');


            // Save User Details and JWT Tokens
            localStorage.setItem(
                'user',
                JSON.stringify(data.user)
            );

            localStorage.setItem(
                'access',
                data.access
            );

            localStorage.setItem(
                'refresh',
                data.refresh
            );


            // Update Login State
            setUser(data.user);

            setMessage(
                data.message || 'Login Successfully!'
            );


            // Clear Form
            setFormData({
                email: '',
                password: ''
            });

            setShowPassword(false);


            // Role-Based Dashboard Navigation
            if (data.user.role === 'student') {

                navigate('/student-dashboard', {
                    replace: true
                });

            } else if (data.user.role === 'librarian') {

                navigate('/librarian-dashboard', {
                    replace: true
                });

            }

        } catch (error) {

            setMessage(
                'Server Connection Failed. Please Try Again.'
            );

        } finally {

            setLoading(false);

        }
    }


    return (

        <div className='login-container'>

            <form
                className='login-form'
                onSubmit={handleSubmit}
            >

                <h2>Welcome Back!</h2>

                <br />

                <h3>Login To Students Library</h3>

                <br />


                {/* Login Message */}
                {message && (
                    <p className='login-message'>
                        {message}
                    </p>
                )}


                {/* Login Success Details */}
                {user && (
                    <div className='login-success'>

                        <h3>
                            Welcome, {user.username}!
                        </h3>

                        <p>
                            Username : {user.username}
                        </p>

                        <p>
                            Email Id : {user.email}
                        </p>

                        <p>
                            Role : {user.role}
                        </p>

                    </div>
                )}


                {/* Email */}
                <div className='form-group'>

                    <label>Email Id :</label>

                    <input
                        type='email'
                        name='email'
                        value={formData.email}
                        onChange={handleChange}
                        placeholder='Enter Email Id'
                        autoComplete='email'
                        required
                        disabled={loading}
                    />

                </div>


                {/* Password */}
                <div className='form-group'>

                    <label>Password :</label>

                    <div className='password-container'>

                        <input
                            type={
                                showPassword
                                    ? 'text'
                                    : 'password'
                            }
                            name='password'
                            value={formData.password}
                            onChange={handleChange}
                            placeholder='Enter Password'
                            autoComplete='current-password'
                            required
                            disabled={loading}
                        />


                        {/* Show / Hide Password */}
                        <button
                            type='button'
                            className='password-eye'
                            onClick={() =>
                                setShowPassword(!showPassword)
                            }
                            aria-label={
                                showPassword
                                    ? 'Hide password'
                                    : 'Show password'
                            }
                            disabled={loading}
                        >

                            {showPassword ? (
                                <EyeOff size={20} />
                            ) : (
                                <Eye size={20} />
                            )}

                        </button>

                    </div>

                </div>


                {/* Login Button */}
                <button
                    type='submit'
                    disabled={loading}
                >

                    {loading
                        ? 'Logging In...'
                        : 'Login'
                    }

                </button>


                {/* Register Link */}
                <p className='register-text'>

                    Don't Have an Account?

                    {' '}

                    <Link to='/register'>
                        Register
                    </Link>

                </p>

            </form>

        </div>

    );
}

export default Login;