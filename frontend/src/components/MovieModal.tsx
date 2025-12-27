import React from 'react';

const IMG_BASE = 'https://image.tmdb.org/t/p/w500';

export default function MovieModal({ movie, onClose, onSave, saved }:{ movie:any | null; onClose: ()=>void; onSave?: (m:any)=>void; saved?: boolean }){
  if(!movie) return null;
  const poster = movie.poster_path ? `${IMG_BASE}${movie.poster_path}` : undefined;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
      <div className="bg-white max-w-3xl w-full rounded shadow overflow-hidden">
        <div className="flex">
          {poster ? <img src={poster} alt={movie.title} className="w-1/3 object-cover" /> : <div className="w-1/3 h-64 bg-gray-200" />}
          <div className="p-4 flex-1">
            <div className="flex justify-between items-start">
              <div>
                <h2 className="text-2xl font-bold">{movie.title}</h2>
                <div className="text-sm text-gray-600">{movie.release_date} • Rating: {movie.vote_average}</div>
              </div>
              <div className="flex gap-2">
                {onSave && (
                  <button onClick={()=>onSave(movie)} className={`px-3 py-1 rounded text-white ${saved ? 'bg-gray-400' : 'bg-green-600 hover:bg-green-700'}`}>{saved ? 'Saved' : 'Save'}</button>
                )}
                <button onClick={onClose} className="px-3 py-1 rounded bg-gray-200">Close</button>
              </div>
            </div>

            <p className="mt-4 text-gray-700">{movie.overview}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
