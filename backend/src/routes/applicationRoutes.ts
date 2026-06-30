import { Router } from 'express';
import {
  createApplication,
  getApplications,
  updateApplicationStatus
} from '../controllers/applicationController';
import { protect, restrictTo } from '../middleware/auth';

const router = Router();

// Retrieve applications (All roles have scoped access)
router.get('/', protect, getApplications);

// Submit applications (Developers only)
router.post('/', protect, restrictTo('developer'), createApplication);

// Accept/reject applications (Companies only)
router.put('/:id/status', protect, restrictTo('company'), updateApplicationStatus);

export default router;
