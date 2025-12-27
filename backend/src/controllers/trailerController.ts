import { Request, Response } from 'express';
import { getMovieTrailers, getWatchProviders } from '../services/tmdb';

/**
 * Get movie trailer
 * @route GET /movies/:movieId/trailer
 * @access Public
 */
export const getTrailer = async (req: Request, res: Response): Promise<Response> => {
  try {
    const { movieId } = req.params;

    if (!movieId) {
      return res.status(400).json({ message: 'Movie ID is required' });
    }

    const { trailer, allTrailers } = await getMovieTrailers(movieId);

    if (!trailer) {
      return res.status(404).json({ 
        message: 'No trailer found for this movie',
        trailers: []
      });
    }

    return res.json({
      trailer: {
        key: trailer.key,
        name: trailer.name,
        site: trailer.site,
        type: trailer.type,
        official: trailer.official,
        publishedAt: trailer.published_at
      },
      allTrailers: allTrailers.map((t: any) => ({
        key: t.key,
        name: t.name,
        site: t.site,
        type: t.type,
        official: t.official
      }))
    });
  } catch (err: any) {
    console.error('Get trailer error:', err);
    return res.status(err.status || 500).json({ 
      message: err.message || 'Failed to fetch trailer' 
    });
  }
};

/**
 * Get watch providers for a movie
 * @route GET /movies/:movieId/providers
 * @access Public
 */
export const getProviders = async (req: Request, res: Response): Promise<Response> => {
  try {
    const { movieId } = req.params;
    const region = (req.query.region as string) || 'US';

    if (!movieId) {
      return res.status(400).json({ message: 'Movie ID is required' });
    }

    const providers = await getWatchProviders(movieId, region);

    return res.json(providers);
  } catch (err: any) {
    console.error('Get providers error:', err);
    return res.status(err.status || 500).json({ 
      message: err.message || 'Failed to fetch watch providers' 
    });
  }
};
