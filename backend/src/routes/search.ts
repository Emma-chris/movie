import { Router } from 'express';
import { searchMoviesController } from '../controllers/searchController';

const router = Router();

router.get('/', searchMoviesController);

export default router;
