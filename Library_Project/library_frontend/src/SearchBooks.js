
import { useEffect, useState } from 'react';
import './SearchBooks.css';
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

    if (image.startsWith('/')) {
        return `${API_URL}${image}`;
    }

    return `${API_URL}/media/${image}`;
}

// Get error message
function getErrorMessage(data) {
    if (data.message) return data.message;
    if (data.detail) return data.detail;

    return 'Unable to Load Books!';
}

function SearchBooks() {
    const [books, setBooks] = useState([]);
    const [search, setSearch] = useState('');
    const [message, setMessage] = useState('Loading books...');
    const [loading, setLoading] = useState(true);

    // Load books when page opens
    useEffect(() => {
        fetchBooks();
    }, []);

    async function fetchBooks() {
        const user = getCurrentUser();

        if (!user) {
            setMessage('Please Login Again!');
            setLoading(false);
            return;
        }

        if (!['student', 'librarian'].includes(user.role)) {
            setMessage('Only Students and Librarians Can Search Books!');
            setLoading(false);
            return;
        }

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
                setMessage('Only Students and Librarians Can Search Books!');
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
        } finally {
            setLoading(false);
        }
    }

    // Filter books
    const searchText = search.trim().toLowerCase();

    const filteredBooks = books.filter(book =>
        (book.title || '').toLowerCase().includes(searchText) ||
        (book.author || '').toLowerCase().includes(searchText) ||
        (book.isbn || '').toLowerCase().includes(searchText) ||
        (book.category || '').toLowerCase().includes(searchText)
    );

    return (
        <div className='searchbooks-container'>
            <h2>Search Books 🔍</h2>

            <input
                type='text'
                placeholder='Search by title, author, ISBN or category...'
                value={search}
                onChange={e => setSearch(e.target.value)}
                disabled={loading || books.length === 0}
            />

            {message && (
                <p className='search-message'>
                    {message}
                </p>
            )}

            {!loading && books.length > 0 && (
                <div className='searchbooks-list'>
                    {filteredBooks.length > 0 ? (
                        filteredBooks.map(book => (
                            <div
                                className='searchbook-card'
                                key={book.id}
                            >
                                <div className='searchbook-layout'>

                                    <div className='searchbook-image-container'>
                                        {book.image ? (
                                            <img
                                                className='searchbook-image'
                                                src={getImageUrl(book.image)}
                                                alt={book.title}
                                                onError={e => {
                                                    e.target.style.display = 'none';
                                                    e.target.nextSibling.style.display = 'flex';
                                                }}
                                            />
                                        ) : null}

                                        <div
                                            className='searchbook-no-image'
                                            style={{
                                                display: book.image ? 'none' : 'flex'
                                            }}
                                        >
                                            No Image
                                        </div>
                                    </div>

                                    <div className='searchbook-details'>
                                        <h3>{book.title}</h3>

                                        <p>
                                            <strong>Author:</strong> {book.author}
                                        </p>

                                        <p>
                                            <strong>Category:</strong> {book.category}
                                        </p>

                                        <p>
                                            <strong>ISBN:</strong> {book.isbn}
                                        </p>

                                        <p>
                                            <strong>Available Copies:</strong> {book.available_copies}
                                        </p>
                                    </div>

                                </div>
                            </div>
                        ))
                    ) : (
                        <p className='search-message'>
                            No Books Found!
                        </p>
                    )}
                </div>
            )}
        </div>
    );
}

export default SearchBooks;
