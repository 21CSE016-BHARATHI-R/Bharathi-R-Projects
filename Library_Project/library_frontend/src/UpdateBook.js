import { useEffect, useState } from 'react';
import './UpdateBook.css';
import { authFetch } from './api';

const API_URL = 'http://127.0.0.1:8000';

const initialFormData = {
    title: '',
    author: '',
    isbn: '',
    category: '',
    description: '',
    total_copies: 1,
    available_copies: 1,
    published_date: ''
};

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

// Get correct image URL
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

// Display backend error messages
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

function UpdateBook() {
    const [books, setBooks] = useState([]);
    const [search, setSearch] = useState('');
    const [selectedBook, setSelectedBook] = useState(null);

    const [formData, setFormData] = useState(initialFormData);

    const [image, setImage] = useState(null);
    const [preview, setPreview] = useState('');

    const [message, setMessage] = useState('Loading books...');
    const [loading, setLoading] = useState(false);
    const [brokenImages, setBrokenImages] = useState({});

    // Preview URL cleanup
    useEffect(() => {
        return () => {
            if (preview.startsWith('blob:')) {
                URL.revokeObjectURL(preview);
            }
        };
    }, [preview]);

    // Load books when page opens
    useEffect(() => {
        fetchBooks();
    }, []);

    async function fetchBooks() {
        const currentUser = getCurrentUser();

        if (!currentUser || currentUser.role !== 'librarian') {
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

    // Select book for editing
    function handleEdit(book) {
        setSelectedBook(book);

        setFormData({
            title: book.title || '',
            author: book.author || '',
            isbn: book.isbn || '',
            category: book.category || '',
            description: book.description || '',
            total_copies: book.total_copies ?? 1,
            available_copies: book.available_copies ?? 1,
            published_date: book.published_date || ''
        });

        setImage(null);
        setPreview(book.image ? getImageUrl(book.image) : '');
        setMessage('');

        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    }

    // Handle text and number inputs
    function handleChange(e) {
        const { name, value } = e.target;

        setFormData(previous => ({
            ...previous,
            [name]: value
        }));

        setMessage('');
    }

    // Handle image selection
    function handleImageChange(e) {
        const file = e.target.files?.[0];

        if (file) {
            setImage(file);
            setPreview(URL.createObjectURL(file));
            setMessage('');
        }
    }

    // Update book
    async function handleSubmit(e) {
        e.preventDefault();

        if (loading || !selectedBook) return;

        const currentUser = getCurrentUser();

        if (!currentUser || currentUser.role !== 'librarian') {
            setMessage('Please Login As Librarian!');
            return;
        }

        const totalCopies = Number(formData.total_copies);
        const availableCopies = Number(formData.available_copies);

        if (
            !Number.isInteger(totalCopies) ||
            !Number.isInteger(availableCopies) ||
            totalCopies < 1 ||
            availableCopies < 0
        ) {
            setMessage('Please Enter Valid Copy Numbers!');
            return;
        }

        if (availableCopies > totalCopies) {
            setMessage(
                'Available Copies Cannot Exceed Total Copies!'
            );
            return;
        }

        const data = new FormData();

        Object.entries(formData).forEach(([key, value]) => {
            if (key === 'total_copies') {
                data.append(key, totalCopies);
            } else if (key === 'available_copies') {
                data.append(key, availableCopies);
            } else {
                data.append(key, value);
            }
        });

        // Append image only if a new image is selected.
        // Otherwise, the existing image remains unchanged.
        if (image) {
            data.append('image', image);
        }

        setLoading(true);
        setMessage('');

        try {
            const response = await authFetch(
                `${API_URL}/api/books/update/${selectedBook.id}/`,
                {
                    method: 'PUT',
                    body: data
                }
            );

            const result = await response.json().catch(() => ({}));

            if (response.status === 401) {
                setMessage('Session Expired! Please Login Again!');

            } else if (response.status === 403) {
                setMessage('Only Librarians Can Update Books!');

            } else if (response.ok) {
                setSelectedBook(null);
                setFormData({ ...initialFormData });
                setImage(null);
                setPreview('');

                const updated = await fetchBooks();

                setMessage(
                    updated
                        ? 'Book Updated Successfully!'
                        : 'Book Updated Successfully! But Unable To Refresh Book List.'
                );

            } else {
                setMessage(getErrorMessage(result));
            }

        } catch (error) {
            console.error('Update Book Error:', error);

            setMessage(
                error.message || 'Server Connection Failed!'
            );

        } finally {
            setLoading(false);
        }
    }

    // Cancel editing
    function handleCancel() {
        if (loading) return;

        setSelectedBook(null);
        setFormData({ ...initialFormData });
        setImage(null);
        setPreview('');
        setMessage('');
    }

    // Search books
    const filteredBooks = books.filter(book =>
        (book.title || '').toLowerCase().includes(search.toLowerCase()) ||
        (book.author || '').toLowerCase().includes(search.toLowerCase()) ||
        (book.isbn || '').toLowerCase().includes(search.toLowerCase()) ||
        (book.category || '').toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className='updatebook-container'>
            <h2>Update Books 📚</h2>

            {selectedBook && (
                <form
                    className='updatebook-form'
                    onSubmit={handleSubmit}
                >
                    <h3>Update Book Details</h3>

                    <div className='updatebook-field'>
                        <label>Book Title</label>
                        <input
                            type='text'
                            name='title'
                            value={formData.title}
                            onChange={handleChange}
                            required
                            disabled={loading}
                        />
                    </div>

                    <div className='updatebook-field'>
                        <label>Author</label>
                        <input
                            type='text'
                            name='author'
                            value={formData.author}
                            onChange={handleChange}
                            required
                            disabled={loading}
                        />
                    </div>

                    <div className='updatebook-field'>
                        <label>ISBN</label>
                        <input
                            type='text'
                            name='isbn'
                            value={formData.isbn}
                            onChange={handleChange}
                            required
                            disabled={loading}
                        />
                    </div>

                    <div className='updatebook-field'>
                        <label>Category</label>
                        <input
                            type='text'
                            name='category'
                            value={formData.category}
                            onChange={handleChange}
                            required
                            disabled={loading}
                        />
                    </div>

                    <div className='updatebook-field'>
                        <label>Description</label>
                        <textarea
                            name='description'
                            value={formData.description}
                            onChange={handleChange}
                            disabled={loading}
                        />
                    </div>

                    <div className='updatebook-field'>
                        <label>Total Copies</label>
                        <input
                            type='number'
                            name='total_copies'
                            min='1'
                            step='1'
                            value={formData.total_copies}
                            onChange={handleChange}
                            required
                            disabled={loading}
                        />
                    </div>

                    <div className='updatebook-field'>
                        <label>Available Copies</label>
                        <input
                            type='number'
                            name='available_copies'
                            min='0'
                            step='1'
                            value={formData.available_copies}
                            onChange={handleChange}
                            required
                            disabled={loading}
                        />
                    </div>

                    <div className='updatebook-field'>
                        <label>Published Date</label>
                        <input
                            type='date'
                            name='published_date'
                            value={formData.published_date}
                            onChange={handleChange}
                            disabled={loading}
                        />
                    </div>

                    <div className='updatebook-field'>
                        <label>Book Image</label>
                        <input
                            type='file'
                            accept='image/*'
                            onChange={handleImageChange}
                            disabled={loading}
                        />
                    </div>

                    {preview && (
                        <div className='updatebook-preview'>
                            <p>Book Image Preview</p>
                            <img
                                src={preview}
                                alt='Book Preview'
                            />
                        </div>
                    )}

                    <div className='updatebook-buttons'>
                        <button
                            type='submit'
                            disabled={loading}
                        >
                            {loading ? 'Updating...' : 'Update Book'}
                        </button>

                        <button
                            type='button'
                            className='cancel-btn'
                            onClick={handleCancel}
                            disabled={loading}
                        >
                            Cancel
                        </button>
                    </div>
                </form>
            )}

            {message && (
                <p className='updatebook-message'>
                    {message}
                </p>
            )}

            <input
                className='updatebook-search'
                type='text'
                placeholder='Search by title, author, ISBN or category...'
                value={search}
                onChange={e => setSearch(e.target.value)}
            />

            <div className='updatebook-list'>
                {filteredBooks.length > 0 ? (
                    filteredBooks.map(book => (
                        <div
                            className='updatebook-card'
                            key={book.id}
                        >
                            <div className='updatebook-layout'>

                                <div className='updatebook-image-container'>
                                    {book.image && !brokenImages[book.id] ? (
                                        <img
                                            className='updatebook-image'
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
                                        <div className='updatebook-no-image'>
                                            No Image
                                        </div>
                                    )}
                                </div>

                                <div className='updatebook-details'>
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
                                        <strong>Available Copies:</strong>{' '}
                                        {book.available_copies}
                                    </p>

                                    <button
                                        type='button'
                                        onClick={() => handleEdit(book)}
                                        disabled={loading}
                                    >
                                        Edit Book
                                    </button>
                                </div>

                            </div>
                        </div>
                    ))
                ) : (
                    <p className='updatebook-message'>
                        No Books Found!
                    </p>
                )}
            </div>
        </div>
    );
}

export default UpdateBook;
