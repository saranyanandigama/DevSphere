import { Router } from 'express';
import {
  sendInvitation,
  getReceivedInvitations,
  getSentInvitations,
  acceptInvitation,
  rejectInvitation,
  cancelInvitation
} from '../controllers/teamInvitationController';
import { protect, restrictTo } from '../middleware/auth';
import { validateSendInvitation } from '../middleware/validation';

const router = Router();

// Retrieve received/sent lists (Developers only)
router.get('/received', protect, restrictTo('developer'), getReceivedInvitations);
router.get('/sent', protect, restrictTo('developer'), getSentInvitations);

// Invitation workflow actions
router.post('/', protect, restrictTo('developer'), validateSendInvitation, sendInvitation);
router.put('/:id/accept', protect, restrictTo('developer'), acceptInvitation);
router.put('/:id/reject', protect, restrictTo('developer'), rejectInvitation);
router.put('/:id/cancel', protect, restrictTo('developer'), cancelInvitation);

export default router;
