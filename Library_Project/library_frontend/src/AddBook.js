import { useState, useEffect } from 'react';
import './AddBook.css';
import { authFetch } from './api';

function AddBook() {
    const initialFormData = {
        title: '',
        author: '',
        isbn: '',
        category: '',
        description: '',
        total_copies: 1,
        available_copies: 1,
        published_date: '',
        image: null
    };

    const [formData, setFormData] = useState(initialFormData);
    const [message, setMessage] = useState('');
    const [preview, setPreview] = useState('');
    const [loading, setLoading] = useState(false);

    // Preview URL cleanup
    useEffect(() => {
        return () => {
            if (preview) {
                URL.revokeObjectURL(preview);
            }
        };
    }, [preview]);

    function handleChange(e) {
        const { name, value, files } = e.target;

        setMessage('');

        if (name === 'image') {
            const file = files && files[0] ? files[0] : null;

            setFormData(prev => ({
                ...prev,
                image: file
            }));

            setPreview(file ? URL.createObjectURL(file) : '');
        } else {
            setFormData(prev => ({
                ...prev,
                [name]: value
            }));
        }
    }

    async function handleSubmit(e) {
        e.preventDefault();

        if (loading) return;

        setMessage('');

        let user = null;

        try {
            user = JSON.parse(localStorage.getItem('user') || 'null');
        } catch {
            setMessage('Invalid Login Details! Please Login Again!');
            return;
        }

        if (!user || user.role !== 'librarian') {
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
            setMessage('Available Copies Cannot Exceed Total Copies!');
            return;
        }

        const data = new FormData();

        Object.keys(formData).forEach(key => {
            if (key === 'image') {
                if (formData.image) {
                    data.append('image', formData.image);
                }
            } else if (key === 'total_copies') {
                data.append(key, totalCopies);
            } else if (key === 'available_copies') {
                data.append(key, availableCopies);
            } else {
                data.append(key, formData[key]);
            }
        });

        setLoading(true);

        try {
            const response = await authFetch(
                'http://127.0.0.1:8000/api/books/add/',
                {
                    method: 'POST',
                    body: data
                }
            );

            const result = await response.json().catch(() => ({}));

            if (response.ok) {
                setMessage(result.message || 'Book Added Successfully!');

                setFormData({ ...initialFormData });
                setPreview('');

                e.target.reset();

            } else if (response.status === 401) {
                setMessage('Session Expired! Please Login Again!');

            } else if (response.status === 403) {
                setMessage('Only Librarians Can Add Books!');

            } else {
                const errorMessage =
                    result.message ||
                    result.detail ||
                    Object.entries(result)
                        .map(([key, value]) =>
                            `${key}: ${Array.isArray(value) ? value.join(', ') : value}`
                        )
                        .join(' | ');

                setMessage(errorMessage || 'Unable To Add Book!');
            }

        } catch (error) {
            console.error('Add Book Error:', error);
            setMessage(error.message || 'Server Connection Failed!');

        } finally {
            setLoading(false);
        }
    }

    return (
        <div className='addbook-container'>
            <form className='addbook-form' onSubmit={handleSubmit}>
                <h2>Add New Book</h2>

                {message && <p>{message}</p>}

                <div className='addbook-field'>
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

                <div className='addbook-field'>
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

                <div className='addbook-field'>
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

                <div className='addbook-field'>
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

                <div className='addbook-field'>
                    <label>Description</label>
                    <textarea
                        name='description'
                        value={formData.description}
                        onChange={handleChange}
                        disabled={loading}
                    />
                </div>

                <div className='addbook-field'>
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

                <div className='addbook-field'>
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

                <div className='addbook-field'>
                    <label>Published Date</label>
                    <input
                        type='date'
                        name='published_date'
                        value={formData.published_date}
                        onChange={handleChange}
                        disabled={loading}
                    />
                </div>

                <div className='addbook-field'>
                    <label>Book Image</label>
                    <input
                        type='file'
                        name='image'
                        accept='image/*'
                        onChange={handleChange}
                        disabled={loading}
                    />
                </div>

                {preview && (
                    <div className='image-preview'>
                        <p>Image Preview</p>
                        <img src={preview} alt='Book Preview' />
                    </div>
                )}

                <button type='submit' disabled={loading}>
                    {loading ? 'Adding Book...' : 'Add Book'}
                </button>
            </form>
        </div>
    );
}

export default AddBook;
