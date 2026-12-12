
import { useEffect, useState } from 'react';
import './AllBorrowRecords.css';
import { authFetch } from './api';

const API_URL = 'http://127.0.0.1:8000';

// Get logged-in user safely
function getCurrentUser() {
    try {
        return JSON.parse(localStorage.getItem('user') || 'null');
    } catch {
        localStorage.removeItem('user');
        localStorage.removeItem('access');
        localStorage.removeItem('refresh');
        return null;
    }
}

// Get image URL
function getImageUrl(image) {
    if (!image) return '';

    if (image.startsWith('http')) {
        return image;
    }

    return image.startsWith('/')
        ? `${API_URL}${image}`
        : `${API_URL}/media/${image}`;
}

// Get backend error message
function getErrorMessage(data) {
    if (data.message) return data.message;
    if (data.detail) return data.detail;

    return 'Something Went Wrong!';
}

function AllBorrowRecords() {
    const [records, setRecords] = useState([]);
    const [message, setMessage] = useState('Loading borrow records...');

    // Load records when page opens
    useEffect(() => {
        fetchRecords();
    }, []);

    async function fetchRecords() {
        const user = getCurrentUser();

        if (!user || user.role !== 'librarian') {
            setMessage('Please Login As Librarian!');
            return;
        }

        try {
            const response = await authFetch(
                `${API_URL}/api/transactions/all-records/`
            );

            const data = await response.json().catch(() => ({}));

            if (response.status === 401) {
                setMessage('Session Expired! Please Login Again.');
                return;
            }

            if (response.status === 403) {
                setMessage('Only Librarians Can View All Borrow Records!');
                return;
            }

            if (!response.ok) {
                setMessage(getErrorMessage(data));
                return;
            }

            const recordList = Array.isArray(data)
                ? data
                : data.records || [];

            setRecords(recordList);

            setMessage(
                recordList.length === 0
                    ? 'No Borrow Records Available!'
                    : ''
            );

        } catch (error) {
            setMessage(error.message || 'Server Connection Failed!');
        }
    }

    // Status CSS class
    function getStatusClass(status) {
        return (status || 'unknown').toLowerCase();
    }

    return (
        <div className='allrecords-container'>
            <h2>All Borrow Records 📚</h2>

            {message && (
                <p className='allrecords-message'>
                    {message}
                </p>
            )}

            <div className='allrecords-list'>
                {records.map(record => (
                    <div
                        className='allrecords-card'
                        key={record.id}
                    >
                        <div className='allrecords-layout'>

                            <div className='allrecords-image'>
                                {record.book_details?.image ? (
                                    <>
                                        <img
                                            src={getImageUrl(record.book_details.image)}
                                            alt={record.book_details.title || 'Book'}
                                            onError={e => {
                                                e.target.style.display = 'none';
                                                e.target.nextSibling.style.display = 'flex';
                                            }}
                                        />

                                        <div
                                            className='allrecords-no-image'
                                            style={{ display: 'none' }}
                                        >
                                            No Image
                                        </div>
                                    </>
                                ) : (
                                    <div className='allrecords-no-image'>
                                        No Image
                                    </div>
                                )}
                            </div>

                            <div className='allrecords-details'>
                                <h3>
                                    {record.book_details?.title || 'Book Details Unavailable'}
                                </h3>

                                <p>
                                    <strong>Author:</strong>{' '}
                                    {record.book_details?.author || 'N/A'}
                                </p>

                                <p>
                                    <strong>ISBN:</strong>{' '}
                                    {record.book_details?.isbn || 'N/A'}
                                </p>

                                <p>
                                    <strong>Student:</strong>{' '}
                                    {record.student_details?.username || 'N/A'}
                                </p>

                                <p>
                                    <strong>Email:</strong>{' '}
                                    {record.student_details?.email || 'N/A'}
                                </p>

                                <p>
                                    <strong>Borrow Date:</strong>{' '}
                                    {record.borrow_date || 'N/A'}
                                </p>

                                <p>
                                    <strong>Return Date:</strong>{' '}
                                    {record.return_date || 'Not Returned'}
                                </p>

                                <p>
                                    <strong>Status:</strong>{' '}
                                    <span
                                        className={`record-status ${getStatusClass(record.status)}`}
                                    >
                                        {record.status || 'Unknown'}
                                    </span>
                                </p>
                            </div>

                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

export default AllBorrowRecords;
