import { useEffect, useState } from 'react';
import './DeleteBook.css';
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

// Get backend error message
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

function DeleteBook() {
    const [books, setBooks] = useState([]);
    const [message, setMessage] = useState('Loading books...');
    const [deletingBook, setDeletingBook] = useState(null);

    // Load books when page opens
    useEffect(() => {
        fetchBooks();
    }, []);

    async function fetchBooks() {
        const user = getCurrentUser();

        if (!user || user.role !== 'librarian') {
            setMessage('Please Login As Librarian!');
            return false;
        }

        try {
            const response = await authFetch(
                `${API_URL}/api/books/get/`
            );

            const data = await response.json().catch(() => ({}));

            if (response.status === 401) {
                setMessage('Session Expired! Please Login Again.');
                return false;
            }

            if (response.status === 403) {
                setMessage('Only Librarians Can Access This Page!');
                return false;
            }

            if (!response.ok) {
                setMessage(getErrorMessage(data));
                return false;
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

            return true;

        } catch (error) {
            setMessage(error.message || 'Server Connection Failed!');
            return false;
        }
    }

    // Delete book
    async function handleDelete(book) {
        if (deletingBook !== null) return;

        const user = getCurrentUser();

        if (!user || user.role !== 'librarian') {
            setMessage('Please Login As Librarian!');
            return;
        }

        const confirmDelete = window.confirm(
            `Are you sure you want to delete "${book.title}"?`
        );

        if (!confirmDelete) {
            return;
        }

        setDeletingBook(book.id);
        setMessage('');

        try {
            const response = await authFetch(
                `${API_URL}/api/books/delete/${book.id}/`,
                {
                    method: 'DELETE'
                }
            );

            const data = await response.json().catch(() => ({}));

            if (response.status === 401) {
                setMessage('Session Expired! Please Login Again.');

            } else if (response.status === 403) {
                setMessage('Only Librarians Can Delete Books!');

            } else if (response.ok) {
                setBooks(previousBooks =>
                    previousBooks.filter(item => item.id !== book.id)
                );

                setMessage(
                    books.length === 1
                        ? 'Book Deleted Successfully! No Books Available!'
                        : 'Book Deleted Successfully!'
                );

            } else {
                setMessage(getErrorMessage(data));
            }

        } catch (error) {
            console.error('Delete Book Error:', error);

            setMessage(
                error.message || 'Server Connection Failed!'
            );

        } finally {
            setDeletingBook(null);
        }
    }

    return (
        <div className='deletebook-container'>
            <h2>Delete Books 📚</h2>

            {message && (
                <p className='deletebook-message'>
                    {message}
                </p>
            )}

            <div className='deletebook-list'>
                {books.map(book => (
                    <div
                        className='deletebook-card'
                        key={book.id}
                    >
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
                            <strong>Total Copies:</strong> {book.total_copies}
                        </p>

                        <p>
                            <strong>Available Copies:</strong> {book.available_copies}
                        </p>

                        <button
                            type='button'
                            onClick={() => handleDelete(book)}
                            disabled={deletingBook !== null}
                        >
                            {deletingBook === book.id
                                ? 'Deleting...'
                                : 'Delete Book'}
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
}

export default DeleteBook;
