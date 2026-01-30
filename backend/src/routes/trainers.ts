import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import { requirePermission } from '../middleware/rbac.js';
import {
  getTrainers,
  getTrainer,
  createTrainer,
  updateTrainer,
  deleteTrainer,
} from '../controllers/staffController.js';

const router = Router();

// All trainer routes require authentication
router.use(authenticate);

// List and get trainers
router.get('/', requirePermission('trainers:read'), getTrainers);
router.get('/:id', requirePermission('trainers:read'), getTrainer);

// Create, update, delete trainers
router.post('/', requirePermission('trainers:write'), createTrainer);
router.put('/:id', requirePermission('trainers:write'), updateTrainer);
router.delete('/:id', requirePermission('trainers:delete'), deleteTrainer);

export default router;
