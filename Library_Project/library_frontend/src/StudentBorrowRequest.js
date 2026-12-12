
import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import './StudentBorrowRequest.css';
import { authFetch } from './api';

const API_URL = 'http://127.0.0.1:8000';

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

function getImageUrl(image) {
    if (!image) return '';

    if (image.startsWith('http')) {
        return image;
    }

    return image.startsWith('/')
        ? `${API_URL}${image}`
        : `${API_URL}/media/${image}`;
}

function getErrorMessage(data) {
    if (data.message) return data.message;
    if (data.detail) return data.detail;

    if (typeof data === 'object' && data !== null) {
        return Object.entries(data)
            .map(([key, value]) => {
                const error = Array.isArray(value)
                    ? value.join(', ')
                    : typeof value === 'object'
                        ? JSON.stringify(value)
                        : value;

                return `${key}: ${error}`;
            })
            .join(' | ');
    }

    return 'Something Went Wrong!';
}

function StudentBorrowRequest() {
    const location = useLocation();
    const navigate = useNavigate();

    const book = location.state?.book;

    const [showConfirmation, setShowConfirmation] = useState(false);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');
    const [success, setSuccess] = useState(false);
    const [brokenImage, setBrokenImage] = useState(false);

    const user = getCurrentUser();

    if (!book) {
        return (
            <div className='student-borrow-container'>
                <div className='student-borrow-card'>
                    <h2>Book Details Not Found!</h2>

                    <p>Please select a book from View Books.</p>

                    <button
                        onClick={() => navigate('/view-books')}
                    >
                        Back To View Books
                    </button>
                </div>
            </div>
        );
    }

    function handleContinue() {
        if (!user || user.role !== 'student') {
            setMessage('Please Login As Student!');
            return;
        }

        if (!localStorage.getItem('access')) {
            setMessage('Please Login Again!');
            return;
        }

        if (Number(book.available_copies) <= 0) {
            setMessage('This Book Is Not Available!');
            return;
        }

        setMessage('');
        setShowConfirmation(true);
    }

    async function handleConfirmBorrow() {
        if (loading || success) return;

        setLoading(true);
        setMessage('');

        try {
            const response = await authFetch(
                `${API_URL}/api/transactions/borrow/`,
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        book: book.id
                    })
                }
            );

            const data = await response.json().catch(() => ({}));

            if (response.status === 401) {
                setMessage('Session Expired! Please Login Again!');
                setShowConfirmation(false);
                return;
            }

            if (response.status === 403) {
                setMessage('Only Students Can Borrow Books!');
                setShowConfirmation(false);
                return;
            }

            if (!response.ok) {
                setMessage(getErrorMessage(data));
                setShowConfirmation(false);
                return;
            }

            setSuccess(true);
            setShowConfirmation(false);
            setMessage(
                data.message ||
                'Borrow Request Submitted Successfully!'
            );

        } catch (error) {
            setMessage(
                error.message || 'Server Connection Failed!'
            );
            setShowConfirmation(false);
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className='student-borrow-container'>

            <div className='student-borrow-card'>

                {success ? (
                    <>
                        <div className='borrow-success-icon'>✓</div>

                        <h2>Borrow Request Submitted!</h2>

                        <p className='borrow-success-text'>
                            {message}
                        </p>

                        <div className='borrow-status'>
                            <strong>Status:</strong>
                            <span>Pending</span>
                        </div>

                        <p>
                            Your request is waiting for librarian approval.
                        </p>

                        <div className='student-borrow-buttons'>
                            <button
                                onClick={() => navigate('/my-borrowed-books')}
                            >
                                My Borrowed Books
                            </button>

                            <button
                                className='student-back-button'
                                onClick={() => navigate('/view-books')}
                            >
                                View Books
                            </button>
                        </div>
                    </>
                ) : (
                    <>
                        <h2>Borrow Request 📚</h2>

                        <div className='student-borrow-book-image'>
                            {book.image && !brokenImage ? (
                                <img
                                    src={getImageUrl(book.image)}
                                    alt={book.title}
                                    onError={() => setBrokenImage(true)}
                                />
                            ) : (
                                <div className='student-no-image'>
                                    No Image Available
                                </div>
                            )}
                        </div>

                        <div className='student-borrow-details'>

                            <h3>{book.title}</h3>

                            <p>
                                <strong>Author:</strong> {book.author}
                            </p>

                            <p>
                                <strong>ISBN:</strong> {book.isbn}
                            </p>

                            <p>
                                <strong>Category:</strong> {book.category}
                            </p>

                            <p>
                                <strong>Description:</strong>{' '}
                                {book.description || 'No Description'}
                            </p>

                            <p>
                                <strong>Available Copies:</strong>{' '}
                                {book.available_copies}
                            </p>

                            <p>
                                <strong>Published Date:</strong>{' '}
                                {book.published_date || 'Not Available'}
                            </p>
                        </div>

                        {message && (
                            <p className='student-borrow-error'>
                                {message}
                            </p>
                        )}

                        <p className='student-borrow-info'>
                            Please check the book details before submitting
                            your borrow request.
                        </p>

                        <div className='student-borrow-buttons'>
                            <button
                                onClick={handleContinue}
                                disabled={
                                    Number(book.available_copies) <= 0
                                }
                            >
                                Continue
                            </button>

                            <button
                                className='student-back-button'
                                onClick={() => navigate('/view-books')}
                            >
                                Back
                            </button>
                        </div>
                    </>
                )}
            </div>

            {/* Confirmation Popup */}
            {showConfirmation && (
                <div className='student-confirm-overlay'>
                    <div
                        className='student-confirm-popup'
                        role='dialog'
                        aria-modal='true'
                        aria-labelledby='student-confirm-title'
                    >
                        <h2 id='student-confirm-title'>
                            Confirm Borrow Request?
                        </h2>

                        <p>
                            Are you sure you want to borrow
                            <strong> {book.title}</strong>?
                        </p>

                        <p>
                            Your request will be sent to the librarian
                            for approval.
                        </p>

                        <div className='student-confirm-buttons'>
                            <button
                                className='student-confirm-button'
                                onClick={handleConfirmBorrow}
                                disabled={loading}
                            >
                                {loading ? 'Submitting...' : 'Confirm'}
                            </button>

                            <button
                                className='student-cancel-button'
                                onClick={() => setShowConfirmation(false)}
                                disabled={loading}
                            >
                                Cancel
                            </button>
                        </div>
                    </div>
                </div>
            )}

        </div>
    );
}

export default StudentBorrowRequest;
