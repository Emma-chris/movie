# Watch Trailer Feature - Complete Implementation Guide

## Overview

A complete "Watch Trailer" feature for the Movie Finder App that fetches trailers from TMDB API and displays them in a beautiful modal with YouTube embed.

**Tech Stack:**

- Backend: Node.js + Express + TypeScript
- Frontend: React + TypeScript + Tailwind CSS
- API: TMDB (The Movie Database)

---

## Backend Implementation

### 1. TMDB Service (`services/tmdb.ts`)

Added `getMovieTrailers` function to fetch trailers from TMDB:

```typescript
export const getMovieTrailers = async (movieId: number | string) => {
  const KEY = process.env.TMDB_API_KEY;
  if (!KEY) {
    throw new Error(
      "TMDB API key is missing. Set TMDB_API_KEY in the backend .env"
    );
  }

  const url = `${TMDB_BASE}/movie/${movieId}/videos?api_key=${encodeURIComponent(
    KEY
  )}`;

  try {
    const res = await axios.get(url);
    const videos = res.data.results || [];

    // Filter for YouTube trailers only
    const youtubeTrailers = videos.filter(
      (video: any) => video.site === "YouTube" && video.type === "Trailer"
    );

    // Prioritize official trailers
    const officialTrailer = youtubeTrailers.find(
      (video: any) => video.official === true
    );
    const trailer = officialTrailer || youtubeTrailers[0];

    return {
      trailer: trailer || null,
      allTrailers: youtubeTrailers,
    };
  } catch (err: any) {
    const msg =
      err?.response?.data?.status_message ||
      err.message ||
      "TMDB request failed";
    const status = err?.response?.status || 502;
    const e: any = new Error(`TMDB error: ${msg}`);
    e.status = status;
    throw e;
  }
};
```

**Features:**

- ✅ Fetches videos from TMDB `/movie/{id}/videos` endpoint
- ✅ Filters only YouTube trailers
- ✅ Prioritizes official trailers
- ✅ Returns fallback if no official trailer exists
- ✅ Proper error handling

---

### 2. Trailer Controller (`controllers/trailerController.ts`)

```typescript
import { Request, Response } from "express";
import { getMovieTrailers } from "../services/tmdb";

export const getTrailer = async (
  req: Request,
  res: Response
): Promise<Response> => {
  try {
    const { movieId } = req.params;

    if (!movieId) {
      return res.status(400).json({ message: "Movie ID is required" });
    }

    const { trailer, allTrailers } = await getMovieTrailers(movieId);

    if (!trailer) {
      return res.status(404).json({
        message: "No trailer found for this movie",
        trailers: [],
      });
    }

    return res.json({
      trailer: {
        key: trailer.key,
        name: trailer.name,
        site: trailer.site,
        type: trailer.type,
        official: trailer.official,
        publishedAt: trailer.published_at,
      },
      allTrailers: allTrailers.map((t: any) => ({
        key: t.key,
        name: t.name,
        site: t.site,
        type: t.type,
        official: t.official,
      })),
    });
  } catch (err: any) {
    console.error("Get trailer error:", err);
    return res.status(err.status || 500).json({
      message: err.message || "Failed to fetch trailer",
    });
  }
};
```

**Features:**

- ✅ Validates movieId parameter
- ✅ Returns 404 if no trailer found
- ✅ Returns formatted trailer data
- ✅ Includes all available trailers
- ✅ Clean error handling

---

### 3. Movies Routes (`routes/movies.ts`)

```typescript
import { Router } from "express";
import { getTrailer } from "../controllers/trailerController";

const router = Router();

router.get("/:movieId/trailer", getTrailer);

export default router;
```

---

### 4. App Configuration (`app.ts`)

```typescript
import moviesRoutes from "./routes/movies";

// API routes (with /api prefix)
app.use("/api/movies", moviesRoutes);

// Public routes (no /api prefix)
app.use("/movies", moviesRoutes);
```

**Available Endpoints:**

- `GET http://localhost:5000/api/movies/:movieId/trailer`
- `GET http://localhost:5000/movies/:movieId/trailer`

---

## Frontend Implementation

### 1. TrailerModal Component (`components/TrailerModal.tsx`)

Beautiful modal with YouTube embed:

```typescript
interface TrailerModalProps {
  isOpen: boolean;
  onClose: () => void;
  trailerKey: string | null;
  movieTitle: string;
}

export default function TrailerModal({
  isOpen,
  onClose,
  trailerKey,
  movieTitle,
}: TrailerModalProps) {
  // Close on Escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };

    if (isOpen) {
      document.addEventListener("keydown", handleEscape);
      document.body.style.overflow = "hidden";
    }

    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "unset";
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-75 backdrop-blur-sm animate-fadeIn"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl bg-gray-900 rounded-lg shadow-2xl overflow-hidden animate-scaleIn"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-700">
          <h3 className="text-xl font-bold text-white">
            {movieTitle} - Trailer
          </h3>
          <button onClick={onClose} className="text-gray-400 hover:text-white">
            {/* Close icon */}
          </button>
        </div>

        {/* Video Container */}
        <div className="relative" style={{ paddingBottom: "56.25%" }}>
          {trailerKey ? (
            <iframe
              className="absolute inset-0 w-full h-full"
              src={`https://www.youtube.com/embed/${trailerKey}?autoplay=1&rel=0`}
              title={`${movieTitle} Trailer`}
              frameBorder="0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center bg-gray-800">
              <div className="text-center text-gray-400">
                <p className="text-lg font-semibold">No trailer available</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
```

**Features:**

- ✅ Backdrop blur overlay
- ✅ YouTube autoplay
- ✅ Escape key to close
- ✅ Click outside to close
- ✅ Smooth fade-in/scale-in animations
- ✅ No trailer fallback UI
- ✅ Prevents body scroll when open
- ✅ Responsive design

---

### 2. Enhanced MovieCard (`components/MovieCard.tsx`)

Added "Watch Trailer" button with loading state:

```typescript
const [trailerKey, setTrailerKey] = useState<string | null>(null);
const [showTrailer, setShowTrailer] = useState(false);
const [loadingTrailer, setLoadingTrailer] = useState(false);

const handleWatchTrailer = async () => {
  setLoadingTrailer(true);
  try {
    const res = await api.get(`/movies/${movie.id}/trailer`);
    const key = res.data.trailer?.key;
    setTrailerKey(key || null);
    setShowTrailer(true);
  } catch (err) {
    console.error("Failed to fetch trailer:", err);
    setTrailerKey(null);
    setShowTrailer(true);
  } finally {
    setLoadingTrailer(false);
  }
};

return (
  <>
    <div className="bg-white rounded shadow overflow-hidden flex flex-col">
      {/* Movie poster */}

      <div className="p-3 flex-1 flex flex-col">
        {/* Title, rating, etc. */}

        <div className="mt-3 flex gap-2 flex-wrap">
          <button
            onClick={handleWatchTrailer}
            disabled={loadingTrailer}
            className="flex-1 px-3 py-2 rounded bg-red-600 text-white hover:bg-red-700 transition-colors disabled:bg-gray-400 font-semibold flex items-center justify-center gap-2"
          >
            {loadingTrailer ? (
              <>
                <svg className="animate-spin h-4 w-4">...</svg>
                Loading...
              </>
            ) : (
              <>
                <svg className="w-4 h-4">...</svg>
                Watch Trailer
              </>
            )}
          </button>

          {/* Other buttons */}
        </div>
      </div>
    </div>

    <TrailerModal
      isOpen={showTrailer}
      onClose={() => setShowTrailer(false)}
      trailerKey={trailerKey}
      movieTitle={movie.title}
    />
  </>
);
```

**Features:**

- ✅ Prominent "Watch Trailer" button
- ✅ Loading spinner while fetching
- ✅ Play icon
- ✅ Red Netflix-style button
- ✅ Handles no trailer gracefully
- ✅ Opens TrailerModal

---

### 3. Custom Animations (`index.css`)

```css
@layer utilities {
  .animate-fadeIn {
    animation: fadeIn 0.2s ease-in-out;
  }

  .animate-scaleIn {
    animation: scaleIn 0.3s ease-out;
  }
}

@keyframes fadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

@keyframes scaleIn {
  from {
    opacity: 0;
    transform: scale(0.95);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}
```

---

## API Response Examples

### Success Response (200)

```json
{
  "trailer": {
    "key": "dQw4w9WgXcQ",
    "name": "Official Trailer",
    "site": "YouTube",
    "type": "Trailer",
    "official": true,
    "publishedAt": "2023-01-15T12:00:00.000Z"
  },
  "allTrailers": [
    {
      "key": "dQw4w9WgXcQ",
      "name": "Official Trailer",
      "site": "YouTube",
      "type": "Trailer",
      "official": true
    },
    {
      "key": "abc123xyz",
      "name": "Teaser Trailer",
      "site": "YouTube",
      "type": "Trailer",
      "official": false
    }
  ]
}
```

### No Trailer Found (404)

```json
{
  "message": "No trailer found for this movie",
  "trailers": []
}
```

### Error Response (500)

```json
{
  "message": "TMDB error: Invalid API key"
}
```

---

## Usage Flow

1. **User clicks "Watch Trailer" button** on MovieCard
2. **Frontend fetches trailer** from `/movies/:movieId/trailer`
3. **Backend queries TMDB** for movie videos
4. **Backend filters** for YouTube trailers
5. **Backend prioritizes** official trailers
6. **Frontend receives** trailer key
7. **TrailerModal opens** with YouTube embed
8. **Video autoplays** in modal
9. **User closes** via ESC, X button, or click outside

---

## Testing

### Test Backend Endpoint

```bash
# Get trailer for movie ID 550 (Fight Club)
curl http://localhost:5000/movies/550/trailer
```

### Test Frontend

1. Start backend: `npm run dev` (in backend folder)
2. Start frontend: `npm run dev` (in frontend folder)
3. Search for a movie
4. Click "Watch Trailer" button
5. Verify modal opens with YouTube video
6. Test close methods (ESC, X, click outside)

---

## Features Summary

### Backend

✅ TMDB API integration  
✅ Filter YouTube trailers only  
✅ Prioritize official trailers  
✅ Fallback to first available trailer  
✅ Clean error handling  
✅ TypeScript types  
✅ RESTful endpoint

### Frontend

✅ Beautiful modal UI  
✅ YouTube embed with autoplay  
✅ Loading state  
✅ No trailer fallback  
✅ Smooth animations  
✅ Escape key support  
✅ Click outside to close  
✅ Prevents body scroll  
✅ Responsive design  
✅ Accessibility friendly

---

## File Structure

```
backend/
├── src/
│   ├── services/
│   │   └── tmdb.ts (added getMovieTrailers)
│   ├── controllers/
│   │   └── trailerController.ts (NEW)
│   ├── routes/
│   │   └── movies.ts (NEW)
│   └── app.ts (updated)

frontend/
├── src/
│   ├── components/
│   │   ├── TrailerModal.tsx (NEW)
│   │   └── MovieCard.tsx (updated)
│   └── index.css (updated)
```

---

## YouTube Embed URL Format

```
https://www.youtube.com/embed/{TRAILER_KEY}?autoplay=1&rel=0
```

**Parameters:**

- `autoplay=1` - Start playing automatically
- `rel=0` - Don't show related videos at end

**Example:**

```
https://www.youtube.com/embed/dQw4w9WgXcQ?autoplay=1&rel=0
```

---

## Troubleshooting

### No trailer found

- Some movies don't have trailers in TMDB
- Modal shows "No trailer available" message

### TMDB API error

- Check `TMDB_API_KEY` in `.env`
- Verify API key is valid
- Check TMDB API status

### Modal not closing

- Ensure ESC key listener is working
- Check backdrop click handler
- Verify z-index is correct

---

## Future Enhancements

- [ ] Multiple trailer selection
- [ ] Trailer quality selection
- [ ] Download trailer option
- [ ] Share trailer button
- [ ] Trailer thumbnails
- [ ] Fullscreen mode
- [ ] Keyboard controls (space to pause)
- [ ] Picture-in-picture mode

---

## Conclusion

The Watch Trailer feature is now fully functional with:

- ✅ Backend TMDB integration
- ✅ Frontend modal component
- ✅ Smooth animations
- ✅ Error handling
- ✅ Clean UI/UX

Enjoy watching trailers! 🎬🍿
