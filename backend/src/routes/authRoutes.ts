import { Router } from 'express';
import { registerDeveloper, registerCompany, login, getMe } from '../controllers/authController';
import { protect } from '../middleware/auth';

const router = Router();

router.post('/register/developer', registerDeveloper);
router.post('/register/company', registerCompany);
router.post('/login', login);
router.get('/me', protect, getMe);

export default router;
