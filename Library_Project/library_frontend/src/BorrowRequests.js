
import { useEffect, useState } from 'react';
import './BorrowRequests.css';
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

function BorrowRequests() {
    const [requests, setRequests] = useState([]);
    const [message, setMessage] = useState('Loading borrow requests...');
    const [loadingId, setLoadingId] = useState(null);

    // Load requests when page opens
    useEffect(() => {
        fetchRequests();
    }, []);

    async function fetchRequests() {
        const user = getCurrentUser();

        if (!user || user.role !== 'librarian') {
            setMessage('Please Login As Librarian!');
            return false;
        }

        try {
            const response = await authFetch(
                `${API_URL}/api/transactions/requests/`
            );

            const data = await response.json().catch(() => ({}));

            if (response.status === 401) {
                setMessage('Session Expired! Please Login Again.');
                return false;
            }

            if (response.status === 403) {
                setMessage('Only Librarians Can View Borrow Requests!');
                return false;
            }

            if (!response.ok) {
                setMessage(getErrorMessage(data));
                return false;
            }

            const requestList = Array.isArray(data)
                ? data
                : data.requests || [];

            setRequests(requestList);

            setMessage(
                requestList.length === 0
                    ? 'No Pending Borrow Requests!'
                    : ''
            );

            return true;

        } catch (error) {
            setMessage(error.message || 'Server Connection Failed!');
            return false;
        }
    }

    // Approve or Reject request
    async function handleAction(borrowId, action) {
        if (loadingId !== null) return;

        const user = getCurrentUser();

        if (!user || user.role !== 'librarian') {
            setMessage('Please Login As Librarian!');
            return;
        }

        const confirmAction = window.confirm(
            `Are you sure you want to ${action} this borrow request?`
        );

        if (!confirmAction) return;

        setLoadingId(borrowId);
        setMessage('');

        try {
            const response = await authFetch(
                `${API_URL}/api/transactions/request-action/${borrowId}/`,
                {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({ action })
                }
            );

            const data = await response.json().catch(() => ({}));

            if (response.status === 401) {
                setMessage('Session Expired! Please Login Again.');
                return;
            }

            if (response.status === 403) {
                setMessage('Only Librarians Can Approve or Reject Requests!');
                return;
            }

            if (!response.ok) {
                setMessage(getErrorMessage(data));
                return;
            }

            const successMessage =
                data.message ||
                `Borrow Request ${action === 'approve' ? 'Approved' : 'Rejected'} Successfully!`;

            setRequests(previous =>
                previous.filter(request => request.id !== borrowId)
            );

            setMessage(successMessage);

        } catch (error) {
            setMessage(error.message || 'Server Connection Failed!');
        } finally {
            setLoadingId(null);
        }
    }

    return (
        <div className='borrowrequests-container'>
            <h2>Borrow Requests 📚</h2>

            {message && (
                <p className='borrowrequests-message'>
                    {message}
                </p>
            )}

            <div className='borrowrequests-list'>
                {requests.map(request => (
                    <div
                        className='borrowrequest-card'
                        key={request.id}
                    >
                        <div className='borrowrequest-layout'>

                            <div className='borrowrequest-image'>
                                {request.book_details?.image ? (
                                    <>
                                        <img
                                            src={getImageUrl(request.book_details.image)}
                                            alt={request.book_details.title || 'Book'}
                                            onError={e => {
                                                e.target.style.display = 'none';
                                                e.target.nextSibling.style.display = 'flex';
                                            }}
                                        />

                                        <div
                                            className='borrowrequest-no-image'
                                            style={{ display: 'none' }}
                                        >
                                            No Image
                                        </div>
                                    </>
                                ) : (
                                    <div className='borrowrequest-no-image'>
                                        No Image
                                    </div>
                                )}
                            </div>

                            <div className='borrowrequest-details'>
                                <h3>
                                    {request.book_details?.title || 'Book Details Unavailable'}
                                </h3>

                                <p>
                                    <strong>Author:</strong>{' '}
                                    {request.book_details?.author || 'N/A'}
                                </p>

                                <p>
                                    <strong>ISBN:</strong>{' '}
                                    {request.book_details?.isbn || 'N/A'}
                                </p>

                                <p>
                                    <strong>Student:</strong>{' '}
                                    {request.student_details?.username || 'N/A'}
                                </p>

                                <p>
                                    <strong>Email:</strong>{' '}
                                    {request.student_details?.email || 'N/A'}
                                </p>

                                <p>
                                    <strong>Request Date:</strong>{' '}
                                    {request.borrow_date || 'N/A'}
                                </p>

                                <p>
                                    <strong>Status:</strong>{' '}
                                    {request.status || 'N/A'}
                                </p>

                                <div className='borrowrequest-actions'>
                                    <button
                                        type='button'
                                        className='approve-button'
                                        onClick={() => handleAction(request.id, 'approve')}
                                        disabled={loadingId !== null}
                                    >
                                        {loadingId === request.id
                                            ? 'Processing...'
                                            : 'Approve'}
                                    </button>

                                    <button
                                        type='button'
                                        className='reject-button'
                                        onClick={() => handleAction(request.id, 'reject')}
                                        disabled={loadingId !== null}
                                    >
                                        {loadingId === request.id
                                            ? 'Processing...'
                                            : 'Reject'}
                                    </button>
                                </div>
                            </div>

                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

export default BorrowRequests;
