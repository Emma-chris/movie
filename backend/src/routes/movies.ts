import { Router } from 'express';
import { getTrailer, getProviders } from '../controllers/trailerController';

const router = Router();

router.get('/:movieId/trailer', getTrailer);
router.get('/:movieId/providers', getProviders);

export default router;
