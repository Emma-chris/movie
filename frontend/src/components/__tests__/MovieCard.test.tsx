import React from 'react';
import { render, screen } from '@testing-library/react';
import MovieCard from '../MovieCard';

const movie = { id: 1, title: 'Test Movie', overview: 'Overview', release_date: '2020-01-01' };

test('renders movie title and buttons', () => {
  render(<MovieCard movie={movie} />);
  expect(screen.getByText('Test Movie')).toBeInTheDocument();
  expect(screen.getByText('Details')).toBeInTheDocument();
});
