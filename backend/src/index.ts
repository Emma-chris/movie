import dotenv from 'dotenv';

dotenv.config();

import app from './app';
import connectDB from './config/db';

// Warn if TMDB key is missing on startup
if (!process.env.TMDB_API_KEY) {
  console.warn('Warning: TMDB_API_KEY is not set. Movie search will fail until you set this in .env');
}

const PORT = process.env.PORT || 5000;

connectDB()
  .then(() => {
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  })
  .catch((err) => {
    console.error('Failed to connect to DB', err);
    process.exit(1);
  });
