import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './ViewBooks.css';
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

function ViewBooks() {
    const navigate = useNavigate();

    const [books, setBooks] = useState([]);
    const [message, setMessage] = useState('Loading books...');
    const [searchTerm, setSearchTerm] = useState('');
    const [brokenImages, setBrokenImages] = useState({});

    const user = getCurrentUser();

    useEffect(() => {
        fetchBooks();
    }, []);

    async function fetchBooks() {
        try {
            const response = await authFetch(
                `${API_URL}/api/books/get/`
            );

            const data = await response.json().catch(() => ({}));

            if (response.status === 401) {
                setMessage('Session Expired! Please Login Again.');
                return;
            }

            if (response.status === 403) {
                setMessage('Only Students and Librarians Can View Books!');
                return;
            }

            if (!response.ok) {
                setMessage(getErrorMessage(data));
                return;
            }

            const bookList = Array.isArray(data)
                ? data
                : data.books || [];

            setBooks(bookList);

            setMessage(
                bookList.length === 0
                    ? 'No Books Available!'
                    : ''
            );

        } catch (error) {
            setMessage(error.message || 'Server Connection Failed!');
        }
    }

    function getImageUrl(image) {
        if (!image) return '';

        if (image.startsWith('http')) {
            return image;
        }

        return `${API_URL}${image.startsWith('/') ? '' : '/media/'}${image}`;
    }

    function handleBorrow(book) {
        if (!user || user.role !== 'student') {
            return;
        }

        if (Number(book.available_copies) <= 0) {
            return;
        }

        navigate('/borrow-request', {
            state: { book }
        });
    }

    const filteredBooks = books.filter(book => {
        const search = searchTerm.trim().toLowerCase();

        return (
            book.title?.toLowerCase().includes(search) ||
            book.author?.toLowerCase().includes(search) ||
            book.category?.toLowerCase().includes(search)
        );
    });

    return (
        <div className='viewbooks-container'>
            <h2>Available Books 📚</h2>

            <div className='book-search-container'>
                <input
                    type='text'
                    className='book-search-input'
                    placeholder='Search by title, author or category...'
                    value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                />
            </div>

            {message && (
                <p className='books-message'>{message}</p>
            )}

            {!message && filteredBooks.length === 0 && (
                <p className='books-message'>No Books Found!</p>
            )}

            <div className='books-list'>
                {filteredBooks.map(book => (
                    <div className='book-card' key={book.id}>
                        <div className='book-layout'>

                            <div className='book-image-container'>
                                {book.image && !brokenImages[book.id] ? (
                                    <img
                                        className='book-image'
                                        src={getImageUrl(book.image)}
                                        alt={book.title}
                                        onError={() => {
                                            setBrokenImages(previous => ({
                                                ...previous,
                                                [book.id]: true
                                            }));
                                        }}
                                    />
                                ) : (
                                    <div className='no-book-image'>
                                        No Image Available
                                    </div>
                                )}
                            </div>

                            <div className='book-details'>
                                <h3>{book.title}</h3>

                                <p><strong>Author:</strong> {book.author}</p>
                                <p><strong>ISBN:</strong> {book.isbn}</p>
                                <p><strong>Category:</strong> {book.category}</p>

                                <p>
                                    <strong>Description:</strong>{' '}
                                    {book.description || 'No Description'}
                                </p>

                                <p>
                                    <strong>Total Copies:</strong>{' '}
                                    {book.total_copies}
                                </p>

                                <p>
                                    <strong>Available Copies:</strong>{' '}
                                    {book.available_copies}
                                </p>

                                <p>
                                    <strong>Published Date:</strong>{' '}
                                    {book.published_date || 'Not Available'}
                                </p>

                                {user?.role === 'student' && (
                                    <button
                                        className='borrow-button'
                                        onClick={() => handleBorrow(book)}
                                        disabled={
                                            Number(book.available_copies) <= 0
                                        }
                                    >
                                        {Number(book.available_copies) <= 0
                                            ? 'Not Available'
                                            : 'Borrow Book'}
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

export default ViewBooks;
