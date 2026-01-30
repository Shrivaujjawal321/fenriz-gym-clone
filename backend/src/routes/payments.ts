import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import { requirePermission } from '../middleware/rbac.js';
import {
  getPayments,
  getPayment,
  createPayment,
} from '../controllers/paymentController.js';

const router = Router();

// All payment routes require authentication
router.use(authenticate);

// List and get payments
router.get('/', requirePermission('payments:read'), getPayments);
router.get('/:id', requirePermission('payments:read'), getPayment);

// Create payment
router.post('/', requirePermission('payments:write'), createPayment);

export default router;
