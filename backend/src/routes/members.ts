import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import { requirePermission } from '../middleware/rbac.js';
import {
  getMembers,
  getMember,
  createMember,
  updateMember,
  deleteMember,
  getMembershipHistory,
  addMembership,
} from '../controllers/memberController.js';

const router = Router();

// All member routes require authentication
router.use(authenticate);

// List and get members
router.get('/', requirePermission('members:read'), getMembers);
router.get('/:id', requirePermission('members:read'), getMember);

// Create, update, delete members
router.post('/', requirePermission('members:write'), createMember);
router.put('/:id', requirePermission('members:write'), updateMember);
router.delete('/:id', requirePermission('members:delete'), deleteMember);

// Membership history
router.get('/:id/membership-history', requirePermission('members:read'), getMembershipHistory);
router.post('/:id/membership', requirePermission('members:write'), addMembership);

export default router;
