import React, { useEffect, useState } from 'react';
import api from '../api';
import MovieCard from '../components/MovieCard';
import { useToast } from '../context/ToastContext';

export default function Favorites() {
  const [favorites, setFavorites] = useState<any[]>([]);
  const { push } = useToast();

  const load = async () => {
    try {
      const res = await api.get('/favorites');
      setFavorites(res.data.favorites || []);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => { load(); }, []);

  const remove = async (id: number | string) => {
    try {
      await api.delete(`/favorites/${id}`);
      setFavorites((s) => s.filter((f) => String(f.id) !== String(id)));
      push({ message: 'Removed from favorites', type: 'success' });
    } catch (err: any) {
      console.error(err);
      push({ message: err?.response?.data?.message || 'Failed to remove', type: 'error' });
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Your Favorites</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {favorites.map((m) => (
          <MovieCard key={m.id} movie={m} onRemove={remove} />
        ))}
      </div>

      {!favorites.length && <div className="text-gray-600 mt-4">No favorites yet — search and save some movies!</div>}
    </div>
  );
}
