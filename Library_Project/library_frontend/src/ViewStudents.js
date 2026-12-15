
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { authFetch } from './api';
import './ViewStudents.css';

const API_URL = 'http://127.0.0.1:8000';

function ViewStudents() {
    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        fetchStudents();
    }, []);

    const fetchStudents = async () => {
        try {
            setLoading(true);
            setError('');

            const response = await authFetch(
                `${API_URL}/api/accounts/students/`
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.detail || data.message || 'Unable to fetch students.'
                );
            }

            setStudents(data.students || []);

        } catch (err) {
            setError(err.message || 'Something went wrong.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="students-page">

            <div className="students-header">
                <h1>👩‍🎓 Registered Students</h1>

                <Link
                    to="/librarian-dashboard"
                    className="students-back-button"
                >
                    Back to Dashboard
                </Link>
            </div>

            <div className="students-summary">
                Total Students: {students.length}
            </div>

            {loading && (
                <p className="students-message">
                    Loading students...
                </p>
            )}

            {error && (
                <div className="students-error">
                    <p>{error}</p>

                    <button
                        className="students-retry-button"
                        onClick={fetchStudents}
                    >
                        Retry
                    </button>
                </div>
            )}

            {!loading && !error && students.length === 0 && (
                <p className="students-message">
                    No students registered yet.
                </p>
            )}

            {!loading && !error && students.length > 0 && (
                <div className="students-table-container">

                    <table className="students-table">

                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Username</th>
                                <th>Name</th>
                                <th>Email</th>
                                <th>Phone</th>
                                <th>Address</th>
                                <th>Status</th>
                                <th>Registered Date</th>
                            </tr>
                        </thead>

                        <tbody>
                            {students.map((student) => (
                                <tr key={student.id}>
                                    <td>{student.id}</td>
                                    <td>{student.username}</td>

                                    <td>
                                        {student.first_name} {student.last_name}
                                    </td>

                                    <td>{student.email}</td>
                                    <td>{student.phone}</td>
                                    <td>{student.address || '-'}</td>

                                    <td>
                                        <span className={
                                            student.is_active
                                                ? 'student-active'
                                                : 'student-inactive'
                                        }>
                                            {student.is_active ? 'Active' : 'Inactive'}
                                        </span>
                                    </td>

                                    <td>
                                        {new Date(
                                            student.created_at
                                        ).toLocaleDateString()}
                                    </td>
                                </tr>
                            ))}
                        </tbody>

                    </table>
                </div>
            )}

        </div>
    );
}

export default ViewStudents;
