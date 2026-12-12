import { useEffect, useState } from 'react';
import './MyBorrowedBooks.css';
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

function MyBorrowedBooks() {
    const [history, setHistory] = useState([]);
    const [message, setMessage] = useState('Loading borrow history...');
    const [loadingId, setLoadingId] = useState(null);

    // Load borrow history when page opens
    useEffect(() => {
        fetchBorrowHistory();
    }, []);

    async function fetchBorrowHistory() {
        const user = getCurrentUser();

        if (!user || user.role !== 'student') {
            setMessage('Please Login As Student!');
            return false;
        }

        try {
            const response = await authFetch(
                `${API_URL}/api/transactions/history/${user.id}/`
            );

            const data = await response.json().catch(() => ({}));

            if (response.status === 401) {
                setMessage('Session Expired! Please Login Again.');
                return false;
            }

            if (response.status === 403) {
                setMessage('You Can Only View Your Own Borrow History!');
                return false;
            }

            if (!response.ok) {
                setMessage(getErrorMessage(data));
                return false;
            }

            const records = Array.isArray(data)
                ? data
                : data.history || [];

            setHistory(records);

            setMessage(
                records.length === 0
                    ? 'No Borrow History Available!'
                    : ''
            );

            return true;

        } catch (error) {
            setMessage(error.message || 'Server Connection Failed!');
            return false;
        }
    }

    // Return borrowed book
    async function handleReturn(record) {
        if (loadingId !== null) return;

        const user = getCurrentUser();

        if (!user || user.role !== 'student') {
            setMessage('Please Login As Student!');
            return;
        }

        const confirmReturn = window.confirm(
            `Are you sure you want to return "${record.book_details?.title || 'this book'}"?`
        );

        if (!confirmReturn) return;

        setLoadingId(record.id);
        setMessage('');

        try {
            const response = await authFetch(
                `${API_URL}/api/transactions/return/${record.id}/`,
                {
                    method: 'PUT'
                }
            );

            const data = await response.json().catch(() => ({}));

            if (response.status === 401) {
                setMessage('Session Expired! Please Login Again.');
                return;
            }

            if (response.status === 403) {
                setMessage('You Cannot Return This Book!');
                return;
            }

            if (!response.ok) {
                setMessage(getErrorMessage(data));
                return;
            }

            const successMessage =
                data.message || 'Book Returned Successfully!';

            const updated = await fetchBorrowHistory();

            if (updated) {
                setMessage(successMessage);
            }

        } catch (error) {
            setMessage(error.message || 'Server Connection Failed!');
        } finally {
            setLoadingId(null);
        }
    }

    // Status CSS class
    function getStatusClass(status) {
        return (status || 'unknown').toLowerCase();
    }

    return (
        <div className='myborrowed-container'>
            <h2>My Borrowed Books 📚</h2>

            {message && (
                <p className='borrow-message'>
                    {message}
                </p>
            )}

            <div className='myborrowed-list'>
                {history.map(record => (
                    <div
                        className='myborrowed-card'
                        key={record.id}
                    >
                        <div className='myborrowed-layout'>

                            <div className='myborrowed-image-container'>
                                {record.book_details?.image ? (
                                    <>
                                        <img
                                            className='myborrowed-image'
                                            src={getImageUrl(record.book_details.image)}
                                            alt={record.book_details.title || 'Book'}
                                            onError={e => {
                                                e.target.style.display = 'none';
                                                e.target.nextSibling.style.display = 'flex';
                                            }}
                                        />

                                        <div
                                            className='myborrowed-no-image'
                                            style={{ display: 'none' }}
                                        >
                                            No Image
                                        </div>
                                    </>
                                ) : (
                                    <div className='myborrowed-no-image'>
                                        No Image
                                    </div>
                                )}
                            </div>

                            <div className='myborrowed-details'>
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
                                        className={`borrow-status ${getStatusClass(record.status)}`}
                                    >
                                        {record.status || 'Unknown'}
                                    </span>
                                </p>

                                {record.status === 'Approved' && (
                                    <button
                                        type='button'
                                        className='return-button'
                                        onClick={() => handleReturn(record)}
                                        disabled={loadingId !== null}
                                    >
                                        {loadingId === record.id
                                            ? 'Returning...'
                                            : 'Return Book'}
                                    </button>
                                )}
                            </div>

                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

export default MyBorrowedBooks;
