import React, { useEffect, useState } from 'react';
import api from '../api';
import MovieCard from '../components/MovieCard';
import { useAuth } from '../context/AuthContext';
import useDebounce from '../hooks/useDebounce';
import LoadingSkeleton from '../components/LoadingSkeleton';
import MovieModal from '../components/MovieModal';
import { useToast } from '../context/ToastContext';

export default function Home() {
  const [q, setQ] = useState('');
  const debouncedQ = useDebounce(q, 400);
  const [results, setResults] = useState<any[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { push } = useToast();
  const { user } = useAuth();
  const [savedIds, setSavedIds] = useState<Set<number | string>>(new Set());
  const [selected, setSelected] = useState<any | null>(null);
  const [recent, setRecent] = useState<string[]>([]);

  useEffect(() => {
    // load recent searches
    const rs = localStorage.getItem('recentSearches');
    if (rs) setRecent(JSON.parse(rs));
  }, []);

  useEffect(() => {
    // when search changes, reset to first page and fetch
    setPage(1);
    const run = async () => {
      if (!debouncedQ) {
        setResults([]);
        setTotalPages(1);
        return;
      }

      setLoading(true);
      setError(null);
      try {
        const res = await api.get('/search', { params: { q: debouncedQ, page: 1 } });
        setResults(res.data.results || []);
        setTotalPages(res.data.total_pages || 1);

        // store recent searches
        const newRecent = [debouncedQ, ...recent.filter(r => r !== debouncedQ)].slice(0, 6);
        setRecent(newRecent);
        localStorage.setItem('recentSearches', JSON.stringify(newRecent));
      } catch (err: any) {
        console.error(err);
        setError('Failed to fetch results');
      } finally {
        setLoading(false);
      }
    };

    run();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedQ]);

  const loadMore = async () => {
    if (!debouncedQ) return;
    if (page >= totalPages) return;
    const next = page + 1;
    setLoading(true);
    try {
      const res = await api.get('/search', { params: { q: debouncedQ, page: next } });
      setResults((s) => [...s, ...(res.data.results || [])]);
      setPage(next);
      setTotalPages(res.data.total_pages || totalPages);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };


  useEffect(() => {
    // load favorites to mark saved state
    const loadFavs = async () => {
      if (!user) return setSavedIds(new Set());
      try {
        const res = await api.get('/favorites');
        const ids = new Set((res.data.favorites || []).map((f:any)=>f.id));
        setSavedIds(ids);
      } catch (err) {
        console.error(err);
      }
    };
    loadFavs();
  }, [user]);

  const onSearchInput = (val: string) => setQ(val);

  const addFavorite = async (movie: any) => {
    if (!user) return push({ message: 'Login to save favorites', type: 'info' });
    try {
      await api.post('/favorites', movie);
      push({ message: 'Saved to favorites', type: 'success' });
      setSavedIds(s => new Set(s).add(movie.id));
    } catch (err: any) {
      push({ message: err?.response?.data?.message || 'Failed to save', type: 'error' });
    }
  };

  const openDetails = (m: any) => setSelected(m);
  const closeDetails = () => setSelected(null);

  // infinite scroll observer
  useEffect(() => {
    const sentinel = document.getElementById('scroll-sentinel');
    if (!sentinel) return;
    const obs = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting && page < totalPages && !loading) {
          loadMore();
        }
      });
    }, { root: null, rootMargin: '200px' });

    obs.observe(sentinel);
    return () => obs.disconnect();
  }, [page, totalPages, loading, debouncedQ]);

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Search Movies</h1>

      <form className="mb-4 flex" onSubmit={(e)=>{ e.preventDefault(); setQ(q); }}>
        <input value={q} onChange={(e) => onSearchInput(e.target.value)} placeholder="Search movies" className="flex-1 p-2 border rounded mr-2" />
        <button type="submit" className="bg-blue-600 text-white px-4 rounded">Search</button>
      </form>

      <div className="flex items-start gap-6">
        <div className="flex-1">
          {error && <div className="text-red-600 mb-3">{error}</div>}

          {loading ? (
            <LoadingSkeleton columns={4} count={8} />
          ) : (
            <div>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {results.map((m) => (
                  <MovieCard key={m.id} movie={m} onSave={addFavorite} disableSave={!user} saved={savedIds.has(m.id)} onDetails={openDetails} />
                ))}
              </div>

              {page < totalPages && (
                <div className="mt-4 text-center">
                  <button onClick={loadMore} className="px-4 py-2 bg-blue-600 text-white rounded">Load more</button>
                </div>
              )}

              {/* infinite scroll sentinel */}
              <div id="scroll-sentinel" />
            </div>
          )}

          {!results.length && !loading && <div className="text-gray-600 mt-4">Try searching for a movie above (e.g., "Matrix").</div>}
        </div>

        <aside className="w-64">
          <div className="bg-white p-3 rounded shadow mb-4">
            <h4 className="font-semibold mb-2">Recent searches</h4>
            {recent.length ? (
              <ul className="space-y-1">
                {recent.map(r => (
                  <li key={r}>
                    <button onClick={()=>setQ(r)} className="text-left text-sm text-gray-700 hover:underline">{r}</button>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="text-sm text-gray-500">No recent searches</div>
            )}
          </div>

          <div className="bg-white p-3 rounded shadow">
            <h4 className="font-semibold mb-2">Tips</h4>
            <div className="text-sm text-gray-500">Search by title, e.g., "Matrix" or "Inception". Click "Details" for more info.</div>
          </div>
        </aside>
      </div>

      {selected && <MovieModal movie={selected} onClose={closeDetails} onSave={addFavorite} saved={savedIds.has(selected.id)} />}
    </div>
  );
}
