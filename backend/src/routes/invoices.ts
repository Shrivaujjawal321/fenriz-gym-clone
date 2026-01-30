import { Router, Request, Response, NextFunction } from 'express';
import { authenticate } from '../middleware/auth.js';
import { requirePermission } from '../middleware/rbac.js';
import {
  getInvoices,
  getInvoice,
  createInvoice,
} from '../controllers/paymentController.js';
import { prisma } from '../config/database.js';
import { generateInvoicePDF } from '../services/pdfService.js';
import { AppError } from '../middleware/errorHandler.js';

const router = Router();

// All invoice routes require authentication
router.use(authenticate);

// List and get invoices
router.get('/', requirePermission('invoices:read'), getInvoices);
router.get('/:id', requirePermission('invoices:read'), getInvoice);

// Create invoice
router.post('/', requirePermission('invoices:write'), createInvoice);

// Generate PDF
router.get('/:id/pdf', requirePermission('invoices:read'), async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;

    const invoice = await prisma.invoice.findUnique({
      where: { id },
      include: {
        member: {
          select: {
            firstName: true,
            lastName: true,
            email: true,
            address: true,
            city: true,
            postalCode: true,
          },
        },
      },
    });

    if (!invoice) {
      throw new AppError('Invoice not found', 404);
    }

    generateInvoicePDF(
      {
        ...invoice,
        amount: invoice.amount.toString(),
        tax: invoice.tax.toString(),
        total: invoice.total.toString(),
      },
      res
    );
  } catch (error) {
    next(error);
  }
});

export default router;
