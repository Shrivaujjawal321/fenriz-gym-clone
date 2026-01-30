import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import {
  getDashboardSummary,
  getExpiringMembers,
} from '../controllers/dashboardController.js';

const router = Router();

// All dashboard routes require authentication
router.use(authenticate);

router.get('/summary', getDashboardSummary);
router.get('/expiring-members', getExpiringMembers);

export default router;
