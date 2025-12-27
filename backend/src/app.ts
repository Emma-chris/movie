import express from 'express';
import morgan from 'morgan';
import helmet from 'helmet';
import cors from 'cors';
import authRoutes from './routes/auth';
import favoritesRoutes from './routes/favorites';
import searchRoutes from './routes/search';
import moviesRoutes from './routes/movies';

const app = express();

app.use(helmet());
app.use(morgan('dev'));
app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/favorites', favoritesRoutes);
app.use('/api/search', searchRoutes);
app.use('/api/movies', moviesRoutes);

// Public (no /api prefix) routes to support frontends that call /search and /favorites
// Useful while the frontend expects top-level paths (avoids 404)
app.use('/search', searchRoutes);
app.use('/movies', moviesRoutes);
import { getPublicFavorites, addPublicFavorite, deletePublicFavorite } from './controllers/favoritesController';
import { optionalAuth } from './middleware/auth';
app.get('/favorites', optionalAuth, getPublicFavorites);
app.post('/favorites', optionalAuth, addPublicFavorite);
app.delete('/favorites/:id', optionalAuth, deletePublicFavorite);

// Public auth routes (no /api prefix) to support frontend calling /auth/signup and /auth/login
app.use('/auth', authRoutes);

app.get('/', (req, res) => res.json({ message: 'Movie Discovery API' }));

// JSON 404 handler for unknown routes
app.use((_req, res) => {
  res.status(404).json({ message: 'Not Found' });
});

// Basic error handler: respond with JSON on errors (must be after routes)
app.use((err: any, _req: any, res: any, _next: any) => {
  console.error(err);
  res.status(err.status || 500).json({ message: err.message || 'Internal server error' });
});

export default app;
