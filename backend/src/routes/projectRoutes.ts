import { Router } from 'express';
import {
  getProjects,
  getProjectById,
  createProject,
  updateProject,
  deleteProject
} from '../controllers/projectController';
import { protect, restrictTo } from '../middleware/auth';

const router = Router();

// Retrieve all projects or retrieve details (all logged-in users)
router.get('/', protect, getProjects);
router.get('/:id', protect, getProjectById);

// Create, update, delete projects (company role only)
router.post('/', protect, restrictTo('company'), createProject);
router.put('/:id', protect, restrictTo('company'), updateProject);
router.delete('/:id', protect, restrictTo('company'), deleteProject);

export default router;
