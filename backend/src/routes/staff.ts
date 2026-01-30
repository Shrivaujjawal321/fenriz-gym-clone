import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import { requirePermission } from '../middleware/rbac.js';
import {
  getStaff,
  getStaffMember,
  createStaff,
  updateStaff,
  deleteStaff,
} from '../controllers/staffController.js';

const router = Router();

// All staff routes require authentication
router.use(authenticate);

// List and get staff
router.get('/', requirePermission('staff:read'), getStaff);
router.get('/:id', requirePermission('staff:read'), getStaffMember);

// Create, update, delete staff
router.post('/', requirePermission('staff:write'), createStaff);
router.put('/:id', requirePermission('staff:write'), updateStaff);
router.delete('/:id', requirePermission('staff:delete'), deleteStaff);

export default router;
