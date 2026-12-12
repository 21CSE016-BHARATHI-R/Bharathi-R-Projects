import { Link } from 'react-router-dom';
import './Register.css';
import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

function Register() {

    const [formData, setFormData] = useState({
        username: '',
        first_name: '',
        last_name: '',
        email: '',
        password: '',
        phone: '',
        address: '',
        role: 'student',
    });

    const [message, setMessage] = useState('');
    const [errors, setErrors] = useState({});
    const [showPassword, setShowPassword] = useState(false);
    const [isRegistered, setIsRegistered] = useState(false);
    const [loading, setLoading] = useState(false);


    // Handle Input Changes
    function handlechange(e) {

        const { name, value } = e.target;

        setFormData({
            ...formData,
            [name]: value
        });

        setErrors({
            ...errors,
            [name]: []
        });

        setMessage('');
    }


    // Handle Registration
    async function handlesubmit(e) {

        e.preventDefault();

        if (loading) return;

        setMessage('');
        setErrors({});
        setIsRegistered(false);
        setLoading(true);

        try {

            const response = await fetch(
                'http://127.0.0.1:8000/api/accounts/register/',
                {
                    method: 'POST',

                    headers: {
                        'Content-Type': 'application/json'
                    },

                    body: JSON.stringify({
                        ...formData,
                        role: 'student'
                    })
                }
            );


            // Read API Response
            const data = await response.json();


            if (response.ok) {

                setMessage(
                    data.message ||
                    'Student Registered Successfully!'
                );

                setIsRegistered(true);


                // Clear Form
                setFormData({
                    username: '',
                    first_name: '',
                    last_name: '',
                    email: '',
                    password: '',
                    phone: '',
                    address: '',
                    role: 'student',
                });

                setShowPassword(false);

            } else {

                // Backend Validation Errors
                setErrors(data);

                setMessage(
                    data.message ||
                    'Please Check Your Details!'
                );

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

        <div className='register-container'>

            <form
                className='register-form'
                onSubmit={handlesubmit}
            >

                <h2>Create Your Account</h2>

                <h4>Join Students Library</h4>


                {/* Registration Message */}
                {message && (

                    <p className={
                        isRegistered
                            ? 'register-success-message'
                            : 'register-error-message'
                    }>

                        {message}

                    </p>

                )}


                <br />


                {/* Username */}
                <div className='form-group'>

                    <label>Username :</label>

                    <input
                        type='text'
                        name='username'
                        value={formData.username}
                        onChange={handlechange}
                        placeholder='Enter Username'
                        autoComplete='username'
                        required
                        disabled={loading}
                    />

                    {errors.username && (
                        <p>{errors.username[0]}</p>
                    )}

                </div>


                {/* First Name */}
                <div className='form-group'>

                    <label>First Name :</label>

                    <input
                        type='text'
                        name='first_name'
                        value={formData.first_name}
                        onChange={handlechange}
                        placeholder='Enter First Name'
                        required
                        disabled={loading}
                    />

                    {errors.first_name && (
                        <p>{errors.first_name[0]}</p>
                    )}

                </div>


                {/* Last Name */}
                <div className='form-group'>

                    <label>Last Name :</label>

                    <input
                        type='text'
                        name='last_name'
                        value={formData.last_name}
                        onChange={handlechange}
                        placeholder='Enter Last Name'
                        required
                        disabled={loading}
                    />

                    {errors.last_name && (
                        <p>{errors.last_name[0]}</p>
                    )}

                </div>


                {/* Email */}
                <div className='form-group'>

                    <label>Email Id :</label>

                    <input
                        type='email'
                        name='email'
                        value={formData.email}
                        onChange={handlechange}
                        placeholder='Enter Email Id'
                        autoComplete='email'
                        required
                        disabled={loading}
                    />

                    {errors.email && (
                        <p>{errors.email[0]}</p>
                    )}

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
                            onChange={handlechange}
                            placeholder='Enter Password'
                            autoComplete='new-password'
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

                            {showPassword
                                ? <EyeOff size={20} />
                                : <Eye size={20} />
                            }

                        </button>

                    </div>

                    {errors.password && (
                        <p>{errors.password[0]}</p>
                    )}

                </div>


                {/* Phone Number */}
                <div className='form-group'>

                    <label>Phone Number :</label>

                    <input
                        type='tel'
                        name='phone'
                        value={formData.phone}
                        onChange={handlechange}
                        placeholder='Enter Phone Number'
                        required
                        disabled={loading}
                    />

                    {errors.phone && (
                        <p>{errors.phone[0]}</p>
                    )}

                </div>


                {/* Address */}
                <div className='form-group'>

                    <label>Address :</label>

                    <textarea
                        name='address'
                        value={formData.address}
                        onChange={handlechange}
                        placeholder='Enter Address'
                        required
                        disabled={loading}
                    />

                    {errors.address && (
                        <p>{errors.address[0]}</p>
                    )}

                </div>


                {/* Role */}
                <div className='form-group'>

                    <label>Register As :</label>

                    <input
                        type='text'
                        value='Student'
                        readOnly
                    />

                </div>


                {/* Submit Button */}
                <button
                    type='submit'
                    disabled={loading}
                >

                    {loading
                        ? 'Creating Account...'
                        : 'Create Account'
                    }

                </button>


                {/* Login Link */}
                {isRegistered ? (

                    <p className='login-text'>

                        Registration Completed!

                        {' '}

                        <Link to='/login'>
                            Login Now
                        </Link>

                    </p>

                ) : (

                    <p className='login-text'>

                        Already have an Account?

                        {' '}

                        <Link to='/login'>
                            Login
                        </Link>

                    </p>

                )}

            </form>

        </div>

    );
}

export default Register;