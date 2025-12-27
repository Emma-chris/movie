import { Request, Response } from 'express';
import tmdb from '../services/tmdb';

export const searchMoviesController = async (req: Request, res: Response) => {
  const q = (req.query.q as string) || (req.query.query as string);
  const page = parseInt((req.query.page as string) || '1', 10) || 1;
  if (!q) return res.status(400).json({ message: 'Query is required' });

  try {
    const results = await tmdb.searchMovies(q, page);
    res.json(results);
  } catch (err: any) {
    console.error('TMDB search error:', err.message || err);
    // If service attached a status (e.g., 401) forward meaningful message
    if (err.status === 401) {
      return res.status(502).json({ message: 'TMDB API unauthorized. Check TMDB_API_KEY' });
    }
    if (err.message && err.message.includes('TMDB API key is missing')) {
      return res.status(500).json({ message: err.message });
    }
    res.status(502).json({ message: 'Failed to fetch from TMDB' });
  }
};

export default { searchMoviesController };
