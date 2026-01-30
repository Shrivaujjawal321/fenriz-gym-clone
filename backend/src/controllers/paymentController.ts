import { Request, Response, NextFunction } from 'express';
import { prisma } from '../config/database.js';
import { AuthRequest } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';
import {
  createPaymentSchema,
  paymentQuerySchema,
  createInvoiceSchema,
  invoiceQuerySchema,
} from '../validators/paymentValidator.js';

// Generate invoice number
const generateInvoiceNumber = async (): Promise<string> => {
  const year = new Date().getFullYear();
  const lastInvoice = await prisma.invoice.findFirst({
    where: {
      invoiceNumber: { startsWith: `INV-${year}` },
    },
    orderBy: { createdAt: 'desc' },
  });

  let nextNumber = 1;
  if (lastInvoice) {
    const lastNumber = parseInt(lastInvoice.invoiceNumber.split('-')[2], 10);
    nextNumber = lastNumber + 1;
  }

  return `INV-${year}-${nextNumber.toString().padStart(5, '0')}`;
};

export const getPayments = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const query = paymentQuerySchema.parse(req.query);
    const { page, limit, memberId, status, paymentMethod, startDate, endDate } = query;

    const skip = (page - 1) * limit;

    const where: any = {};

    if (memberId) {
      where.memberId = memberId;
    }

    if (status && status !== 'ALL') {
      where.status = status;
    }

    if (paymentMethod && paymentMethod !== 'ALL') {
      where.paymentMethod = paymentMethod;
    }

    if (startDate || endDate) {
      where.paymentDate = {};
      if (startDate) {
        where.paymentDate.gte = new Date(startDate);
      }
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        where.paymentDate.lte = end;
      }
    }

    const [payments, total] = await Promise.all([
      prisma.payment.findMany({
        where,
        skip,
        take: limit,
        orderBy: { paymentDate: 'desc' },
        include: {
          member: {
            select: {
              id: true,
              memberNumber: true,
              firstName: true,
              lastName: true,
            },
          },
          invoice: {
            select: {
              id: true,
              invoiceNumber: true,
            },
          },
        },
      }),
      prisma.payment.count({ where }),
    ]);

    res.json({
      payments: payments.map(p => ({
        ...p,
        amount: p.amount.toString(),
      })),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getPayment = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;

    const payment = await prisma.payment.findUnique({
      where: { id },
      include: {
        member: {
          select: {
            id: true,
            memberNumber: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
        invoice: true,
      },
    });

    if (!payment) {
      throw new AppError('Payment not found', 404);
    }

    res.json({
      payment: {
        ...payment,
        amount: payment.amount.toString(),
        invoice: payment.invoice
          ? {
              ...payment.invoice,
              amount: payment.invoice.amount.toString(),
              tax: payment.invoice.tax.toString(),
              total: payment.invoice.total.toString(),
            }
          : null,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const createPayment = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const data = createPaymentSchema.parse(req.body);

    // Verify member exists
    const member = await prisma.member.findUnique({
      where: { id: data.memberId },
    });

    if (!member) {
      throw new AppError('Member not found', 404);
    }

    // Verify invoice exists if provided
    if (data.invoiceId) {
      const invoice = await prisma.invoice.findUnique({
        where: { id: data.invoiceId },
      });

      if (!invoice) {
        throw new AppError('Invoice not found', 404);
      }
    }

    const payment = await prisma.payment.create({
      data: {
        memberId: data.memberId,
        amount: data.amount,
        paymentMethod: data.paymentMethod,
        paymentDate: data.paymentDate ? new Date(data.paymentDate) : new Date(),
        reference: data.reference,
        notes: data.notes,
        invoiceId: data.invoiceId,
        status: 'COMPLETED',
      },
      include: {
        member: {
          select: {
            memberNumber: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });

    // Update invoice status if linked
    if (data.invoiceId) {
      await prisma.invoice.update({
        where: { id: data.invoiceId },
        data: {
          status: 'PAID',
          paidDate: new Date(),
        },
      });
    }

    // Audit log
    if (req.user) {
      await prisma.auditLog.create({
        data: {
          userId: req.user.id,
          action: 'CREATE',
          entity: 'Payment',
          entityId: payment.id,
          newValues: { amount: data.amount, memberId: data.memberId },
          ipAddress: req.ip,
          userAgent: req.headers['user-agent'],
        },
      });
    }

    res.status(201).json({
      message: 'Payment recorded successfully',
      payment: {
        ...payment,
        amount: payment.amount.toString(),
      },
    });
  } catch (error) {
    next(error);
  }
};

// Invoice endpoints
export const getInvoices = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const query = invoiceQuerySchema.parse(req.query);
    const { page, limit, memberId, status, startDate, endDate } = query;

    const skip = (page - 1) * limit;

    const where: any = {};

    if (memberId) {
      where.memberId = memberId;
    }

    if (status && status !== 'ALL') {
      where.status = status;
    }

    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) {
        where.createdAt.gte = new Date(startDate);
      }
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        where.createdAt.lte = end;
      }
    }

    const [invoices, total] = await Promise.all([
      prisma.invoice.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          member: {
            select: {
              id: true,
              memberNumber: true,
              firstName: true,
              lastName: true,
            },
          },
          _count: {
            select: { payments: true },
          },
        },
      }),
      prisma.invoice.count({ where }),
    ]);

    res.json({
      invoices: invoices.map(i => ({
        ...i,
        amount: i.amount.toString(),
        tax: i.tax.toString(),
        total: i.total.toString(),
      })),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getInvoice = async (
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
            id: true,
            memberNumber: true,
            firstName: true,
            lastName: true,
            email: true,
            address: true,
            city: true,
            postalCode: true,
          },
        },
        payments: {
          orderBy: { paymentDate: 'desc' },
        },
      },
    });

    if (!invoice) {
      throw new AppError('Invoice not found', 404);
    }

    res.json({
      invoice: {
        ...invoice,
        amount: invoice.amount.toString(),
        tax: invoice.tax.toString(),
        total: invoice.total.toString(),
        payments: invoice.payments.map(p => ({
          ...p,
          amount: p.amount.toString(),
        })),
      },
    });
  } catch (error) {
    next(error);
  }
};

export const createInvoice = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const data = createInvoiceSchema.parse(req.body);

    // Verify member exists
    const member = await prisma.member.findUnique({
      where: { id: data.memberId },
    });

    if (!member) {
      throw new AppError('Member not found', 404);
    }

    // Calculate amounts
    const subtotal = data.items.reduce(
      (sum, item) => sum + item.quantity * item.unitPrice,
      0
    );
    const tax = subtotal * (data.taxRate / 100);
    const total = subtotal + tax;

    const invoiceNumber = await generateInvoiceNumber();

    const invoice = await prisma.invoice.create({
      data: {
        invoiceNumber,
        memberId: data.memberId,
        amount: subtotal,
        tax,
        total,
        dueDate: new Date(data.dueDate),
        items: data.items,
        status: 'UNPAID',
      },
      include: {
        member: {
          select: {
            memberNumber: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });

    // Audit log
    if (req.user) {
      await prisma.auditLog.create({
        data: {
          userId: req.user.id,
          action: 'CREATE',
          entity: 'Invoice',
          entityId: invoice.id,
          newValues: { invoiceNumber, total, memberId: data.memberId },
          ipAddress: req.ip,
          userAgent: req.headers['user-agent'],
        },
      });
    }

    res.status(201).json({
      message: 'Invoice created successfully',
      invoice: {
        ...invoice,
        amount: invoice.amount.toString(),
        tax: invoice.tax.toString(),
        total: invoice.total.toString(),
      },
    });
  } catch (error) {
    next(error);
  }
};
