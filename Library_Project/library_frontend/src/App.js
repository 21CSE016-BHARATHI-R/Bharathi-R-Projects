
import { BrowserRouter, Link, Route, Routes } from 'react-router-dom';
import './App.css';

import Register from './Register';
import Login from './Login';
import AddBook from './AddBook';
import ViewBooks from './ViewBooks';
import UpdateBook from './UpdateBook';
import DeleteBook from './DeleteBook';
import SearchBooks from './SearchBooks';
import MyBorrowedBooks from './MyBorrowedBooks';
import BorrowRequests from './BorrowRequests';
import StudentBorrowRequest from './StudentBorrowRequest';
import AllBorrowRecords from './AllBorrowRecords';
import Logout from './Logout';
import ProtectedRoute from './ProtectedRoute';
import ViewStudents from './ViewStudents';
import MyProfile from './MyProfile';

// Home Component
function Home() {
    return (
        <div className='App'>
            <nav className='navbar'>
                <h1>📚 Students Library</h1>

                <div className='nav-links'>
                    <Link to='/'>Home</Link>
                    <Link to='/view-books'>Books</Link>
                    <a href='#about'>About</a>
                    <Link to='/login'>Login</Link>
                    <Link to='/register' className='register-btn'>
                        Register
                    </Link>
                </div>
            </nav>

            <section className='hero' id='home'>
                <div className='hero-content'>
                    <h1>Welcome To Students Library 📚</h1>
                    <h4>
                        Explore Thousands Of Books, Discover New Knowledge
                        And Manage Your Library Activities Easily.
                    </h4>

                    <Link to='/view-books' className='explore-btn'>
                        Explore Books
                    </Link>
                </div>
            </section>

            <section className='features' id='about'>
                <h2>Our Services</h2>

                <div className='feature-container'>
                    <div className='feature-card'>
                        <h3>📖 Book Collections</h3>
                        <h4>
                            Explore And Discover Different Books.
                        </h4>
                    </div>

                    <div className='feature-card'>
                        <h3>👩‍🎓 Student Management</h3>
                        <h4>
                            Manage Student Details and Accounts.
                        </h4>
                    </div>

                    <div className='feature-card'>
                        <h3>📚 Book Management</h3>
                        <h4>
                            Manage Book Issues And Return Activities.
                        </h4>
                    </div>
                </div>
            </section>

            <footer>
                <p>
                    © 2026 Students Library. All Rights Reserved.
                </p>
            </footer>
        </div>
    );
}

// Student Dashboard
function StudentDashboard() {
    return (
        <div className='dashboard-container'>
            <nav className='dashboard-navbar'>
                <h2>📚 Students Library</h2>

                <div className='nav-links'>
                    <Link to='/'>Home</Link>
                    <Logout />
                </div>
            </nav>

            <div className='dashboard-content'>
                <h1>Welcome To Student Dashboard 🎓</h1>
                <p>Manage your library activities easily.</p>

                <div className='dashboard-cards'>

                    <div className='dashboard-card'>
                        <h2>📖</h2>
                        <h3>View Books</h3>
                        <p>
                            Explore all available books in the library.
                        </p>
                        <Link to='/view-books' className='dashboard-button'>
                            View Books
                        </Link>
                    </div>

                    <div className='dashboard-card'>
                        <h2>🔍</h2>
                        <h3>Search Books</h3>
                        <p>
                            Find books using title, author or category.
                        </p>
                        <Link to='/search-books' className='dashboard-button'>
                            Search Books
                        </Link>
                    </div>

                    <div className='dashboard-card'>
                        <h2>📚</h2>
                        <h3>Borrow Books</h3>
                        <p>
                            Browse available books and send borrow requests.
                        </p>
                        <Link to='/view-books' className='dashboard-button'>
                            Borrow Books
                        </Link>
                    </div>

                    <div className='dashboard-card'>
                        <h2>📖</h2>
                        <h3>My Borrowed Books</h3>
                        <p>
                            View your borrow requests and book history.
                        </p>
                        <Link
                            to='/my-borrowed-books'
                            className='dashboard-button'
                        >
                            My Borrowed Books
                        </Link>
                    </div>

                    <div className='dashboard-card'>
                        <h2>👤</h2>
                        <h3>My Profile</h3>
                        <p>
                            View your personal details and account information.
                        </p>
                        <Link to='/my-profile' className='dashboard-button'>
                            My Profile
                        </Link>
                    </div>

                </div>
            </div>
        </div>
    );
}

// Librarian Dashboard
function LibrarianDashboard() {
    return (
        <div className='dashboard-container'>
            <nav className='dashboard-navbar'>
                <h2>📚 Students Library</h2>

                <div className='nav-links'>
                    <Link to='/'>Home</Link>
                    <Logout />
                </div>
            </nav>

            <div className='dashboard-content'>
                <h1>Welcome To Librarian Dashboard 📚</h1>
                <p>
                    Manage books and student library activities.
                </p>

                <div className='dashboard-cards'>

                    <div className='dashboard-card'>
                        <h2>➕</h2>
                        <h3>Add Books</h3>
                        <p>
                            Add new books to the library collection.
                        </p>
                        <Link to='/add-book' className='dashboard-button'>
                            Add Books
                        </Link>
                    </div>

                    <div className='dashboard-card'>
                        <h2>📖</h2>
                        <h3>View Books</h3>
                        <p>
                            View all books available in the library.
                        </p>
                        <Link to='/view-books' className='dashboard-button'>
                            View Books
                        </Link>
                    </div>

                    <div className='dashboard-card'>
                        <h2>✏️</h2>
                        <h3>Update Books</h3>
                        <p>
                            Update existing book information.
                        </p>
                        <Link to='/update-book' className='dashboard-button'>
                            Update Books
                        </Link>
                    </div>

                    <div className='dashboard-card'>
                        <h2>📋</h2>
                        <h3>Borrow Requests</h3>
                        <p>
                            View and manage student borrow requests.
                        </p>
                        <Link to='/borrow-requests' className='dashboard-button'>
                            View Requests
                        </Link>
                    </div>

                    <div className='dashboard-card'>
                        <h2>📚</h2>
                        <h3>All Borrow Records</h3>
                        <p>
                            View all student borrowing and returning records.
                        </p>
                        <Link
                            to='/all-borrow-records'
                            className='dashboard-button'
                        >
                            View All Records
                        </Link>
                    </div>

                    <div className='dashboard-card'>
                        <h2>🗑️</h2>
                        <h3>Delete Books</h3>
                        <p>
                            Remove unwanted books from the library collection.
                        </p>
                        <Link to='/delete-book' className='dashboard-button'>
                            Delete Books
                        </Link>
                    </div>

                    <div className='dashboard-card'>
                        <h2>🔄</h2>
                        <h3>Manage Transactions</h3>
                        <p>
                            Manage book issue and return activities.
                        </p>
                        <Link to='/borrow-requests' className='dashboard-button'>
                            Manage Transactions
                        </Link>
                    </div>

                    <div className='dashboard-card'>
                        <h2>👩‍🎓</h2>
                        <h3>View Students</h3>
                        <p>
                            View registered student details.
                        </p>
                        <Link to='/view-students' className='dashboard-button'>
                            View Students
                        </Link>
                    </div>

                    <div className='dashboard-card'>
                        <h2>👤</h2>
                        <h3>My Profile</h3>
                        <p>
                            View your personal details and account information.
                        </p>
                        <Link to='/my-profile' className='dashboard-button'>
                            My Profile
                        </Link>
                    </div>

                </div>
            </div>
        </div>
    );
}

// 404 Page
function NotFound() {
    return (
        <div className='dashboard-container'>
            <div className='dashboard-content'>
                <h1>404 - Page Not Found</h1>
                <p>
                    The page you are looking for does not exist.
                </p>
                <Link to='/' className='dashboard-button'>
                    Go Home
                </Link>
            </div>
        </div>
    );
}

// Main Component
function App() {
    return (
        <BrowserRouter>
            <Routes>

                {/* Home */}
                <Route path='/' element={<Home />} />

                {/* Authentication */}
                <Route path='/register' element={<Register />} />
                <Route path='/login' element={<Login />} />

                {/* Student Dashboard */}
                <Route
                    path='/student-dashboard'
                    element={
                        <ProtectedRoute allowedRoles={['student']}>
                            <StudentDashboard />
                        </ProtectedRoute>
                    }
                />

                {/* Librarian Dashboard */}
                <Route
                    path='/librarian-dashboard'
                    element={
                        <ProtectedRoute allowedRoles={['librarian']}>
                            <LibrarianDashboard />
                        </ProtectedRoute>
                    }
                />

                {/* View Books */}
                <Route
                    path='/view-books'
                    element={
                        <ProtectedRoute allowedRoles={['student', 'librarian']}>
                            <ViewBooks />
                        </ProtectedRoute>
                    }
                />

                {/* Search Books */}
                <Route
                    path='/search-books'
                    element={
                        <ProtectedRoute allowedRoles={['student']}>
                            <SearchBooks />
                        </ProtectedRoute>
                    }
                />

                {/* Student Borrow Request */}
                <Route
                    path='/borrow-request'
                    element={
                        <ProtectedRoute allowedRoles={['student']}>
                            <StudentBorrowRequest />
                        </ProtectedRoute>
                    }
                />

                {/* Student Borrow History */}
                <Route
                    path='/my-borrowed-books'
                    element={
                        <ProtectedRoute allowedRoles={['student']}>
                            <MyBorrowedBooks />
                        </ProtectedRoute>
                    }
                />

                {/* Add Book */}
                <Route
                    path='/add-book'
                    element={
                        <ProtectedRoute allowedRoles={['librarian']}>
                            <AddBook />
                        </ProtectedRoute>
                    }
                />

                {/* Update Book */}
                <Route
                    path='/update-book'
                    element={
                        <ProtectedRoute allowedRoles={['librarian']}>
                            <UpdateBook />
                        </ProtectedRoute>
                    }
                />

                {/* Delete Book */}
                <Route
                    path='/delete-book'
                    element={
                        <ProtectedRoute allowedRoles={['librarian']}>
                            <DeleteBook />
                        </ProtectedRoute>
                    }
                />

                {/* Librarian Borrow Requests */}
                <Route
                    path='/borrow-requests'
                    element={
                        <ProtectedRoute allowedRoles={['librarian']}>
                            <BorrowRequests />
                        </ProtectedRoute>
                    }
                />

                {/* All Borrow Records */}
                <Route
                    path='/all-borrow-records'
                    element={
                        <ProtectedRoute allowedRoles={['librarian']}>
                            <AllBorrowRecords />
                        </ProtectedRoute>
                    }
                />

                {/* View Students */}
                <Route
                    path='/view-students'
                    element={
                        <ProtectedRoute allowedRoles={['librarian']}>
                            <ViewStudents />
                        </ProtectedRoute>
                    }
                />

                {/* My Profile - Student and Librarian */}
                <Route
                    path='/my-profile'
                    element={
                        <ProtectedRoute allowedRoles={['student', 'librarian']}>
                            <MyProfile />
                        </ProtectedRoute>
                    }
                />

                {/* 404 Page */}
                <Route path='*' element={<NotFound />} />

            </Routes>
        </BrowserRouter>
    );
}

export default App;
