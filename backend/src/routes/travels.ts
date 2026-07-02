import { Router } from 'express';
import {
  handleListTravels,
  handleListMyTravels,
  handleGetTravel,
  handleCreateTravel,
  handleUpdateTravel,
  handleDeleteTravel,
} from '../handlers/travelHandlers.js';
import { authMiddleware } from '../middleware/auth.js';

const router = Router();

router.get('/', handleListTravels);
router.get('/my', authMiddleware, handleListMyTravels);
router.get('/:id', handleGetTravel);
router.post('/', authMiddleware, handleCreateTravel);
router.put('/:id', authMiddleware, handleUpdateTravel);
router.delete('/:id', authMiddleware, handleDeleteTravel);

export default router;
