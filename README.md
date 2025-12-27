# Movie Discovery App

Full-stack Movie Discovery App

**Tech:** TypeScript, React (Vite), Tailwind CSS, Node.js, Express, MongoDB (local)

---

## Prerequisites

- Node.js (>= 14)
- npm or yarn
- MongoDB running locally (default: mongodb://127.0.0.1:27017/movie-db)

## Backend

1. cd backend
2. cp .env.example .env and set values (JWT_SECRET, MONGO_URI, TMDB_API_KEY)
3. npm install
4. npm run dev

The backend runs on http://localhost:5000 by default and exposes REST endpoints under `/api`.

## Frontend

1. cd frontend
2. cp .env.example .env (optional)
3. npm install
4. npm run dev

Vite dev server proxies `/api` to the backend (see `vite.config.ts`). To change the target, set `VITE_API_URL` in `.env`.

### Testing

Run frontend unit tests (Vitest + Testing Library):

1. cd frontend
2. npm install (ensure `vitest` and `@testing-library/*` devDeps are installed)
3. npm run test

### Notes on features

- Search supports pagination and infinite scroll; results are loaded from TMDB with `page` parameter. Click "Load more" or scroll to the bottom to load additional pages. 
- Save/remove uses API endpoints and shows toast notifications for success/failure.
- Recent searches are stored in `localStorage`.

## Notes

- Authentication uses JWT stored in `localStorage` for simplicity.
- Favorites are saved in MongoDB under the authenticated user document.

### TMDB API key

This app uses The Movie Database (TMDB) and requires a TMDB API key. Obtain one at https://developers.themoviedb.org and set it in the backend `.env`:

```
TMDB_API_KEY=your_tmdb_api_key
```

If you do not set the key, search requests will return an error explaining the missing/invalid key.

---

Happy hacking! 🎬
