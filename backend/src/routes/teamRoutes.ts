import { Router } from 'express';
import {
  createTeam,
  getTeamById,
  getMyTeam,
  updateTeam,
  deleteTeam,
  leaveTeam,
  removeMember,
  transferLeadership
} from '../controllers/teamController';
import { protect, restrictTo } from '../middleware/auth';
import { isTeamLeader } from '../middleware/teamAuth';
import { validateCreateTeam, validateUpdateTeam } from '../middleware/validation';

const router = Router();

// Developer active team query
router.get('/my-team', protect, restrictTo('developer'), getMyTeam);

// Retrieve details about a specific team profile
router.get('/:id', protect, getTeamById);

// Team creation (only developers)
router.post('/', protect, restrictTo('developer'), validateCreateTeam, createTeam);

// Leave active team
router.post('/my-team/leave', protect, restrictTo('developer'), leaveTeam);

// Team operations gated via team leader validation
router.put('/:id', protect, restrictTo('developer'), isTeamLeader, validateUpdateTeam, updateTeam);
router.delete('/:id', protect, restrictTo('developer'), isTeamLeader, deleteTeam);

router.post('/:id/members/remove', protect, restrictTo('developer'), isTeamLeader, removeMember);
router.post('/:id/transfer-leadership', protect, restrictTo('developer'), isTeamLeader, transferLeadership);

export default router;
