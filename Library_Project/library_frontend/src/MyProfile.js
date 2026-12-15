import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { authFetch } from './api';
import './MyProfile.css';

const API_URL = 'http://127.0.0.1:8000';

function MyProfile() {
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        fetchProfile();
    }, []);

    const fetchProfile = async () => {
        try {
            setLoading(true);
            setError('');

            const response = await authFetch(
                `${API_URL}/api/accounts/my-profile/`
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.detail || data.message || 'Unable to fetch profile.'
                );
            }

            setProfile(data.profile);

        } catch (err) {
            setError(err.message || 'Something went wrong.');
        } finally {
            setLoading(false);
        }
    };

    const currentUser = JSON.parse(
        localStorage.getItem('user') || 'null'
    );

    const dashboardPath = currentUser?.role === 'librarian'
        ? '/librarian-dashboard'
        : '/student-dashboard';

    return (
        <div className="profile-page">

            <div className="profile-header">
                <h1>My Profile</h1>

                <Link to={dashboardPath} className="profile-back-button">
                    Back to Dashboard
                </Link>
            </div>

            {loading && <p className="profile-message">Loading profile...</p>}

            {error && (
                <div className="profile-error">
                    <p>{error}</p>
                    <button onClick={fetchProfile}>Retry</button>
                </div>
            )}

            {!loading && !error && profile && (
                <div className="profile-card">

                    <div className="profile-avatar">👤</div>

                    <h2>
                        {profile.first_name} {profile.last_name}
                    </h2>

                    <p className="profile-role">
                        {profile.role}
                    </p>

                    <div className="profile-details">

                        <div className="profile-row">
                            <span>User ID</span>
                            <strong>{profile.id}</strong>
                        </div>

                        <div className="profile-row">
                            <span>Username</span>
                            <strong>{profile.username}</strong>
                        </div>

                        <div className="profile-row">
                            <span>First Name</span>
                            <strong>{profile.first_name}</strong>
                        </div>

                        <div className="profile-row">
                            <span>Last Name</span>
                            <strong>{profile.last_name}</strong>
                        </div>

                        <div className="profile-row">
                            <span>Email</span>
                            <strong>{profile.email}</strong>
                        </div>

                        <div className="profile-row">
                            <span>Phone</span>
                            <strong>{profile.phone}</strong>
                        </div>

                        <div className="profile-row">
                            <span>Address</span>
                            <strong>{profile.address || '-'}</strong>
                        </div>

                        <div className="profile-row">
                            <span>Role</span>
                            <strong>{profile.role}</strong>
                        </div>

                        <div className="profile-row">
                            <span>Account Status</span>
                            <strong>
                                {profile.is_active ? 'Active' : 'Inactive'}
                            </strong>
                        </div>

                        <div className="profile-row">
                            <span>Registered Date</span>
                            <strong>
                                {new Date(
                                    profile.created_at
                                ).toLocaleDateString()}
                            </strong>
                        </div>

                    </div>
                </div>
            )}

        </div>
    );
}

export default MyProfile;
