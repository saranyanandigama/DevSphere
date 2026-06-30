import { Router } from 'express';
import {
  createTeam,
  getTeamById,
  getMyTeam,
  updateTeam,
  deleteTeam
} from '../controllers/teamController';
import { protect, restrictTo } from '../middleware/auth';

const router = Router();

// Developer active team query
router.get('/my-team', protect, restrictTo('developer'), getMyTeam);

// Retrieve details about a specific team profile
router.get('/:id', protect, getTeamById);

// Team CRUD (Leader actions gated via controller ownership verification)
router.post('/', protect, restrictTo('developer'), createTeam);
router.put('/:id', protect, restrictTo('developer'), updateTeam);
router.delete('/:id', protect, restrictTo('developer'), deleteTeam);

export default router;
