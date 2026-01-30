import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import {
  login,
  logout,
  getMe,
  register,
  changePassword,
} from '../controllers/authController.js';

const router = Router();

// Public routes
router.post('/login', login);

// Protected routes
router.post('/logout', authenticate, logout);
router.get('/me', authenticate, getMe);
router.post('/register', authenticate, register); // Only admins can register new users
router.post('/change-password', authenticate, changePassword);

export default router;
