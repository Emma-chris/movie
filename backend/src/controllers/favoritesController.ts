import { Response } from 'express';
import User from '../models/User';
import { AuthRequest } from '../middleware/auth';

export const getFavorites = async (req: AuthRequest, res: Response) => {
  try {
    const user = await User.findById(req.userId).select('favorites');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({ favorites: user.favorites });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// Public-facing favorites: if a valid token is provided, returns the user's favorites; otherwise returns an empty array
export const getPublicFavorites = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.userId) return res.json({ favorites: [] });
    const user = await User.findById(req.userId).select('favorites');
    if (!user) return res.json({ favorites: [] });
    res.json({ favorites: user.favorites });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// Public POST /favorites: accepts JSON movie object in body.
// If the request includes a valid Bearer token (optionalAuth), the movie will be persisted to the user's favorites in MongoDB.
// If no valid token is provided, the endpoint will accept the JSON and respond with a helpful message (not persisted).
export const addPublicFavorite = async (req: AuthRequest, res: Response) => {
  const movie = req.body as any;
  if (!movie || (!movie.id && !movie.title)) {
    return res.status(400).json({ message: 'Movie object with an id or title is required' });
  }

  // If not authenticated, do not persist; return a friendly response so frontend can still show saved state locally
  if (!req.userId) {
    return res.status(200).json({ message: 'Not authenticated; favorite not persisted', favorites: [] });
  }

  try {
    const user = await User.findById(req.userId);
    if (!user) return res.status(404).json({ message: 'User not found' });

    // Avoid duplicates - compare TMDB IDs as numbers
    const movieId = Number(movie.id);
    if (user.favorites.some((m: any) => Number(m.id) === movieId)) {
      return res.status(400).json({ message: 'Movie already in favorites' });
    }

    user.favorites.push(movie);
    await user.save();
    res.status(201).json({ message: 'Saved', favorites: user.favorites });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

/**
 * Public DELETE /favorites/:movieId
 * Removes favorite for authenticated users; returns friendly message for unauthenticated users
 * @route DELETE /favorites/:movieId
 * @access Public (optional auth)
 */
export const deletePublicFavorite = async (req: AuthRequest, res: Response): Promise<Response> => {
  // Extract and convert movieId to number
  const movieIdParam = req.params.movieId || req.params.id;
  const movieId = Number(movieIdParam);

  // Validate movieId is a valid number
  if (isNaN(movieId)) {
    return res.status(400).json({ 
      message: 'Invalid movieId format. Must be a number.' 
    });
  }

  // If not authenticated, nothing to delete; return a 200 with message so frontend can handle it gracefully
  if (!req.userId) {
    return res.status(200).json({ 
      message: 'Not authenticated; nothing deleted', 
      favorites: [] 
    });
  }

  try {
    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const initialLength = user.favorites.length;

    // Filter out the movie with matching TMDB ID (compare as numbers)
    user.favorites = user.favorites.filter((movie: any) => {
      const storedMovieId = Number(movie.id);
      return storedMovieId !== movieId;
    });

    // Check if any movie was actually removed
    if (user.favorites.length === initialLength) {
      return res.status(404).json({ 
        message: `Movie with ID ${movieId} not found in favorites` 
      });
    }

    await user.save();
    return res.json({ 
      message: 'Deleted', 
      favorites: user.favorites 
    });
  } catch (err) {
    console.error('Error deleting favorite:', err);
    return res.status(500).json({ message: 'Server error' });
  }
};

export const addFavorite = async (req: AuthRequest, res: Response) => {
  const movie = req.body as any;
  try {
    const user = await User.findById(req.userId);
    if (!user) return res.status(404).json({ message: 'User not found' });

    // Avoid duplicates - compare TMDB IDs as numbers
    const movieId = Number(movie.id);
    if (user.favorites.some((m: any) => Number(m.id) === movieId)) {
      return res.status(400).json({ message: 'Movie already in favorites' });
    }

    user.favorites.push(movie);
    await user.save();
    res.status(201).json({ favorites: user.favorites });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

/**
 * Remove a favorite movie by TMDB movieId
 * @route DELETE /api/favorites/:movieId
 * @access Private (requires JWT auth)
 */
export const removeFavorite = async (req: AuthRequest, res: Response): Promise<Response> => {
  try {
    // Extract movieId from route params and convert to number
    const movieIdParam = req.params.movieId;
    const movieId = Number(movieIdParam);

    // Validate movieId is a valid number
    if (isNaN(movieId)) {
      return res.status(400).json({ 
        message: 'Invalid movieId format. Must be a number.' 
      });
    }

    // Find user by authenticated userId
    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Store initial length to detect if movie was actually removed
    const initialLength = user.favorites.length;

    // Filter out the movie with matching TMDB ID (compare as numbers)
    user.favorites = user.favorites.filter((movie: any) => {
      const storedMovieId = Number(movie.id);
      return storedMovieId !== movieId;
    });

    // Check if any movie was actually removed
    if (user.favorites.length === initialLength) {
      return res.status(404).json({ 
        message: `Movie with ID ${movieId} not found in favorites` 
      });
    }

    // Save updated favorites to database
    await user.save();

    return res.json({ 
      message: 'Favorite removed successfully', 
      favorites: user.favorites 
    });
  } catch (err) {
    console.error('Error removing favorite:', err);
    return res.status(500).json({ message: 'Server error' });
  }
};
