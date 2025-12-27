import React, { useState } from 'react';
import TrailerModal from './TrailerModal';
import WatchProvidersModal from './WatchProvidersModal';
import api from '../api';

const IMG_BASE = 'https://image.tmdb.org/t/p/w500';

interface Movie {
  id: number | string;
  title: string;
  poster_path?: string | null;
  overview?: string;
  release_date?: string;
  vote_average?: number;
}

export default function MovieCard({
  movie,
  onSave,
  onRemove,
  disableSave,
  onDetails,
  saved,
}: {
  movie: Movie;
  onSave?: (m: Movie) => void;
  onRemove?: (id: number | string) => void;
  disableSave?: boolean;
  onDetails?: (m: Movie)=>void;
  saved?: boolean;
}) {
  const poster = movie.poster_path ? `${IMG_BASE}${movie.poster_path}` : undefined;
  
  // Trailer state
  const [trailerKey, setTrailerKey] = useState<string | null>(null);
  const [showTrailer, setShowTrailer] = useState(false);
  const [loadingTrailer, setLoadingTrailer] = useState(false);

  // Watch providers state
  const [providers, setProviders] = useState<any>(null);
  const [showProviders, setShowProviders] = useState(false);
  const [loadingProviders, setLoadingProviders] = useState(false);

  const handleWatchTrailer = async () => {
    setLoadingTrailer(true);
    try {
      const res = await api.get(`/movies/${movie.id}/trailer`);
      const key = res.data.trailer?.key;
      setTrailerKey(key || null);
      setShowTrailer(true);
    } catch (err) {
      console.error('Failed to fetch trailer:', err);
      setTrailerKey(null);
      setShowTrailer(true);
    } finally {
      setLoadingTrailer(false);
    }
  };

  const handleWatchFullMovie = async () => {
    setLoadingProviders(true);
    try {
      const res = await api.get(`/movies/${movie.id}/providers`);
      setProviders(res.data);
      setShowProviders(true);
    } catch (err) {
      console.error('Failed to fetch providers:', err);
      setProviders(null);
      setShowProviders(true);
    } finally {
      setLoadingProviders(false);
    }
  };

  return (
    <>
      <div className="bg-white rounded shadow overflow-hidden flex flex-col">
        {poster ? (
          <img src={poster} alt={movie.title} className="w-full h-56 object-cover" />
        ) : (
          <div className="w-full h-56 bg-gray-200 flex items-center justify-center text-gray-500">No image</div>
        )}

        <div className="p-3 flex-1 flex flex-col">
          <div className="flex items-start justify-between">
            <h3 className="font-semibold text-lg">{movie.title}</h3>
            <div className="flex items-center gap-2">
              {typeof movie.vote_average === 'number' && (
                <div className="text-sm bg-yellow-300 text-yellow-900 px-2 py-0.5 rounded">⭐ {movie.vote_average.toFixed(1)}</div>
              )}
              {saved && <div className="text-xs bg-blue-600 text-white px-2 py-0.5 rounded">Saved</div>}
            </div>
          </div>

          <p className="text-sm text-gray-600 mt-2 flex-1">{movie.overview ? movie.overview.slice(0, 120) + (movie.overview.length > 120 ? '...' : '') : ''}</p>
          
          <div className="mt-3 flex items-center justify-between">
            <div className="text-xs text-gray-500">{movie.release_date}</div>
          </div>

          <div className="mt-3 flex gap-2 flex-wrap">
            <button 
              onClick={handleWatchTrailer} 
              disabled={loadingTrailer}
              className="flex-1 px-3 py-2 rounded bg-red-600 text-white hover:bg-red-700 transition-colors disabled:bg-gray-400 font-semibold flex items-center justify-center gap-2"
            >
              {loadingTrailer ? (
                <>
                  <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Loading...
                </>
              ) : (
                <>
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M6.3 2.841A1.5 1.5 0 004 4.11V15.89a1.5 1.5 0 002.3 1.269l9.344-5.89a1.5 1.5 0 000-2.538L6.3 2.84z" />
                  </svg>
                  Watch Trailer
                </>
              )}
            </button>

            <button 
              onClick={handleWatchFullMovie} 
              disabled={loadingProviders}
              className="flex-1 px-3 py-2 rounded bg-blue-600 text-white hover:bg-blue-700 transition-colors disabled:bg-gray-400 font-semibold flex items-center justify-center gap-2"
            >
              {loadingProviders ? (
                <>
                  <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Loading...
                </>
              ) : (
                <>
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                  </svg>
                  Watch Full Movie
                </>
              )}
            </button>
            
            {onDetails && (
              <button onClick={()=>onDetails(movie)} className="px-3 py-2 rounded bg-gray-200 hover:bg-gray-300 transition-colors">
                Details
              </button>
            )}
            
            {onSave && (
              <button 
                onClick={() => onSave(movie)} 
                disabled={disableSave || saved} 
                className={`px-3 py-2 rounded text-white transition-colors ${disableSave || saved ? 'bg-gray-400' : 'bg-green-600 hover:bg-green-700'}`}
              >
                {saved ? '❤️ Saved' : '🤍 Save'}
              </button>
            )}
            
            {onRemove && (
              <button onClick={() => onRemove(movie.id)} className="px-3 py-2 rounded text-white bg-red-600 hover:bg-red-700 transition-colors">
                Remove
              </button>
            )}
          </div>
        </div>
      </div>

      <TrailerModal 
        isOpen={showTrailer}
        onClose={() => setShowTrailer(false)}
        trailerKey={trailerKey}
        movieTitle={movie.title}
      />

      <WatchProvidersModal 
        isOpen={showProviders}
        onClose={() => setShowProviders(false)}
        movieTitle={movie.title}
        providers={providers}
        loading={loadingProviders}
      />
    </>
  );
}
