import React from 'react';
import { render, screen } from '@testing-library/react';
import Home from '../Home';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from '../../context/AuthContext';
import { ToastProvider } from '../../context/ToastContext';

test('renders search input', () => {
  render(
    <AuthProvider>
      <ToastProvider>
        <BrowserRouter>
          <Home />
        </BrowserRouter>
      </ToastProvider>
    </AuthProvider>
  );

  expect(screen.getByPlaceholderText('Search movies')).toBeInTheDocument();
});
