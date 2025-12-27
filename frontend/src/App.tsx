import React from 'react';
import { Routes, Route, Link } from 'react-router-dom';
import Home from './pages/Home';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Favorites from './pages/Favorites';
import { AuthProvider, useAuth } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import { ToastProvider } from './context/ToastContext';

function Nav() {
  const { user, logout } = useAuth();
  return (
    <nav className="p-4 bg-white shadow flex items-center justify-between">
      <div className="flex items-center">
        <Link to="/" className="mr-4 font-bold text-lg">Movie Discovery</Link>
        <Link to="/" className="mr-4 text-sm text-gray-700 hover:underline">Home</Link>
        {user && <Link to="/favorites" className="mr-4 text-sm text-gray-700 hover:underline">Favorites</Link>}
      </div>
      <div>
        {user ? (
          <>
            <span className="mr-4 text-sm text-gray-700">{user.email}</span>
            <button onClick={logout} className="px-3 py-1 bg-red-500 text-white rounded hover:bg-red-600">Logout</button>
          </>
        ) : (
          <>
            <Link to="/login" className="mr-4 text-sm text-gray-700 hover:underline">Login</Link>
            <Link to="/signup" className="text-sm text-gray-700 hover:underline">Signup</Link>
          </>
        )}
      </div>
    </nav>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <div className="min-h-screen bg-gray-100">
          <Nav />
          <main className="p-4">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<Signup />} />
              <Route path="/favorites" element={<ProtectedRoute><Favorites /></ProtectedRoute>} />
            </Routes>
          </main>
        </div>
      </ToastProvider>
    </AuthProvider>
  );
}
