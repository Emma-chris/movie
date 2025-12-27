import axios from 'axios';

const TMDB_BASE = 'https://api.themoviedb.org/3';

export const searchMovies = async (query: string, page = 1) => {
  const KEY = process.env.TMDB_API_KEY;
  if (!KEY) {
    throw new Error('TMDB API key is missing. Set TMDB_API_KEY in the backend .env');
  }

  // Build URL with api_key in querystring (TMDB v3 key uses api_key param, not Bearer token)
  const url = `${TMDB_BASE}/search/movie?api_key=${encodeURIComponent(KEY)}&query=${encodeURIComponent(query)}&include_adult=false&page=${encodeURIComponent(String(page))}`;

  try {
    // DEBUG: log the exact TMDB URL (without exposing the key in production logs)
    // eslint-disable-next-line no-console
    console.debug('[tmdb] GET', url.replace(/api_key=[^&]+/, 'api_key=REDACTED'));
    const res = await axios.get(url);
    return res.data;
  } catch (err: any) {
    // Normalize error to include useful information upstream
    const msg = err?.response?.data?.status_message || err.message || 'TMDB request failed';
    const status = err?.response?.status || 502;
    const e: any = new Error(`TMDB error: ${msg}`);
    e.status = status;
    throw e;
  }
};

/**
 * Get movie trailers from TMDB
 * @param movieId - TMDB movie ID
 * @returns Trailer data with YouTube key
 */
export const getMovieTrailers = async (movieId: number | string) => {
  const KEY = process.env.TMDB_API_KEY;
  if (!KEY) {
    throw new Error('TMDB API key is missing. Set TMDB_API_KEY in the backend .env');
  }

  const url = `${TMDB_BASE}/movie/${movieId}/videos?api_key=${encodeURIComponent(KEY)}`;

  try {
    console.debug('[tmdb] GET', url.replace(/api_key=[^&]+/, 'api_key=REDACTED'));
    const res = await axios.get(url);
    const videos = res.data.results || [];

    // Filter for YouTube trailers only
    const youtubeTrailers = videos.filter(
      (video: any) => video.site === 'YouTube' && video.type === 'Trailer'
    );

    // Prioritize official trailers
    const officialTrailer = youtubeTrailers.find((video: any) => video.official === true);
    const trailer = officialTrailer || youtubeTrailers[0];

    return {
      trailer: trailer || null,
      allTrailers: youtubeTrailers
    };
  } catch (err: any) {
    const msg = err?.response?.data?.status_message || err.message || 'TMDB request failed';
    const status = err?.response?.status || 502;
    const e: any = new Error(`TMDB error: ${msg}`);
    e.status = status;
    throw e;
  }
};

/**
 * Get watch providers for a movie
 * @param movieId - TMDB movie ID
 * @param region - ISO 3166-1 country code (e.g., 'US', 'GB', 'CA')
 * @returns Watch provider data
 */
export const getWatchProviders = async (movieId: number | string, region: string = 'US') => {
  const KEY = process.env.TMDB_API_KEY;
  if (!KEY) {
    throw new Error('TMDB API key is missing. Set TMDB_API_KEY in the backend .env');
  }

  const url = `${TMDB_BASE}/movie/${movieId}/watch/providers?api_key=${encodeURIComponent(KEY)}`;

  try {
    console.debug('[tmdb] GET', url.replace(/api_key=[^&]+/, 'api_key=REDACTED'));
    const res = await axios.get(url);
    const results = res.data.results || {};
    
    // Get providers for the specified region
    const regionData = results[region.toUpperCase()] || null;

    return {
      region: region.toUpperCase(),
      link: regionData?.link || null,
      flatrate: regionData?.flatrate || [], // Subscription services (Netflix, Disney+, etc.)
      rent: regionData?.rent || [],         // Rental services
      buy: regionData?.buy || [],           // Purchase services
      availableRegions: Object.keys(results)
    };
  } catch (err: any) {
    const msg = err?.response?.data?.status_message || err.message || 'TMDB request failed';
    const status = err?.response?.status || 502;
    const e: any = new Error(`TMDB error: ${msg}`);
    e.status = status;
    throw e;
  }
};

export default { searchMovies, getMovieTrailers, getWatchProviders };
