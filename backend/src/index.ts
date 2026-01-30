import express from 'express';
import cors from 'cors';
import { prisma } from './config/database.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';

// Routes
import authRoutes from './routes/auth.js';
import dashboardRoutes from './routes/dashboard.js';
import memberRoutes from './routes/members.js';
import planRoutes from './routes/plans.js';
import paymentRoutes from './routes/payments.js';
import invoiceRoutes from './routes/invoices.js';
import staffRoutes from './routes/staff.js';
import trainerRoutes from './routes/trainers.js';

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({
  origin: ['http://localhost:3000', 'http://localhost:3001', 'http://localhost:3002', 'http://localhost:3003', 'http://localhost:3004', 'http://localhost:3005'],
  credentials: true,
}));
app.use(express.json());

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/admin/dashboard', dashboardRoutes);
app.use('/api/members', memberRoutes);
app.use('/api/plans', planRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/invoices', invoiceRoutes);
app.use('/api/staff', staffRoutes);
app.use('/api/trainers', trainerRoutes);

// Notifications endpoint (part of dashboard)
app.get('/api/notifications/expiring-members', async (req, res, next) => {
  try {
    const { days = '7' } = req.query;
    const daysNum = parseInt(days as string, 10) || 7;

    const now = new Date();
    const futureDate = new Date(now.getTime() + daysNum * 24 * 60 * 60 * 1000);

    const expiringMemberships = await prisma.membershipHistory.findMany({
      where: {
        status: 'ACTIVE',
        endDate: {
          gte: now,
          lte: futureDate,
        },
      },
      include: {
        member: {
          select: {
            id: true,
            memberNumber: true,
            firstName: true,
            lastName: true,
            email: true,
            phone: true,
          },
        },
        plan: {
          select: {
            name: true,
          },
        },
      },
      orderBy: { endDate: 'asc' },
    });

    res.json({
      count: expiringMemberships.length,
      memberships: expiringMemberships.map(m => ({
        ...m,
        price: m.price.toString(),
        daysUntilExpiry: Math.ceil((m.endDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)),
      })),
    });
  } catch (error) {
    next(error);
  }
});

// Error handling
app.use(notFoundHandler);
app.use(errorHandler);

// Start server
const startServer = async () => {
  try {
    // Test database connection
    await prisma.$connect();
    console.log('Database connected successfully');

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
      console.log(`Health check: http://localhost:${PORT}/health`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();

// Graceful shutdown
process.on('SIGINT', async () => {
  await prisma.$disconnect();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  await prisma.$disconnect();
  process.exit(0);
});
