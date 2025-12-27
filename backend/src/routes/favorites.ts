import { Router } from 'express';
import auth from '../middleware/auth';
import { addFavorite, removeFavorite, getFavorites } from '../controllers/favoritesController';

const router = Router();

router.get('/', auth, getFavorites);
router.post('/', auth, addFavorite);
router.delete('/:movieId', auth, removeFavorite);

export default router;
