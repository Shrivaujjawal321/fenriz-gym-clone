import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import { requirePermission } from '../middleware/rbac.js';
import {
  getPlans,
  getPlan,
  createPlan,
  updatePlan,
  deletePlan,
} from '../controllers/planController.js';

const router = Router();

// All plan routes require authentication
router.use(authenticate);

// List and get plans
router.get('/', requirePermission('plans:read'), getPlans);
router.get('/:id', requirePermission('plans:read'), getPlan);

// Create, update, delete plans
router.post('/', requirePermission('plans:write'), createPlan);
router.put('/:id', requirePermission('plans:write'), updatePlan);
router.delete('/:id', requirePermission('plans:delete'), deletePlan);

export default router;
