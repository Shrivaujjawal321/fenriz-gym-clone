import { Request, Response, NextFunction } from 'express';
import { prisma } from '../config/database.js';
import { AuthRequest } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';
import {
  createStaffSchema,
  updateStaffSchema,
  createTrainerSchema,
  updateTrainerSchema,
} from '../validators/staffValidator.js';

// Staff Controllers
export const getStaff = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { includeInactive } = req.query;

    const where: any = {};
    if (includeInactive !== 'true') {
      where.isActive = true;
    }

    const staff = await prisma.staff.findMany({
      where,
      orderBy: { firstName: 'asc' },
    });

    res.json({
      staff: staff.map(s => ({
        ...s,
        salary: s.salary?.toString() || null,
      })),
    });
  } catch (error) {
    next(error);
  }
};

export const getStaffMember = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;

    const staffMember = await prisma.staff.findUnique({
      where: { id },
    });

    if (!staffMember) {
      throw new AppError('Staff member not found', 404);
    }

    res.json({
      staff: {
        ...staffMember,
        salary: staffMember.salary?.toString() || null,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const createStaff = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const data = createStaffSchema.parse(req.body);

    const existingStaff = await prisma.staff.findUnique({
      where: { email: data.email },
    });

    if (existingStaff) {
      throw new AppError('A staff member with this email already exists', 409);
    }

    const staffMember = await prisma.staff.create({
      data: {
        ...data,
        hireDate: new Date(data.hireDate),
      },
    });

    // Audit log
    if (req.user) {
      await prisma.auditLog.create({
        data: {
          userId: req.user.id,
          action: 'CREATE',
          entity: 'Staff',
          entityId: staffMember.id,
          newValues: { email: staffMember.email, position: staffMember.position },
          ipAddress: req.ip,
          userAgent: req.headers['user-agent'],
        },
      });
    }

    res.status(201).json({
      message: 'Staff member created successfully',
      staff: {
        ...staffMember,
        salary: staffMember.salary?.toString() || null,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const updateStaff = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;
    const data = updateStaffSchema.parse(req.body);

    const existingStaff = await prisma.staff.findUnique({
      where: { id },
    });

    if (!existingStaff) {
      throw new AppError('Staff member not found', 404);
    }

    // Check email uniqueness
    if (data.email && data.email !== existingStaff.email) {
      const emailExists = await prisma.staff.findUnique({
        where: { email: data.email },
      });
      if (emailExists) {
        throw new AppError('A staff member with this email already exists', 409);
      }
    }

    const staffMember = await prisma.staff.update({
      where: { id },
      data: {
        ...data,
        hireDate: data.hireDate ? new Date(data.hireDate) : undefined,
      },
    });

    // Audit log
    if (req.user) {
      await prisma.auditLog.create({
        data: {
          userId: req.user.id,
          action: 'UPDATE',
          entity: 'Staff',
          entityId: staffMember.id,
          oldValues: existingStaff,
          newValues: data,
          ipAddress: req.ip,
          userAgent: req.headers['user-agent'],
        },
      });
    }

    res.json({
      message: 'Staff member updated successfully',
      staff: {
        ...staffMember,
        salary: staffMember.salary?.toString() || null,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const deleteStaff = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;

    const staffMember = await prisma.staff.findUnique({
      where: { id },
    });

    if (!staffMember) {
      throw new AppError('Staff member not found', 404);
    }

    // Soft delete
    await prisma.staff.update({
      where: { id },
      data: { isActive: false },
    });

    // Audit log
    if (req.user) {
      await prisma.auditLog.create({
        data: {
          userId: req.user.id,
          action: 'DELETE',
          entity: 'Staff',
          entityId: id,
          ipAddress: req.ip,
          userAgent: req.headers['user-agent'],
        },
      });
    }

    res.json({ message: 'Staff member deactivated successfully' });
  } catch (error) {
    next(error);
  }
};

// Trainer Controllers
export const getTrainers = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { includeInactive } = req.query;

    const where: any = {};
    if (includeInactive !== 'true') {
      where.isActive = true;
    }

    const trainers = await prisma.trainer.findMany({
      where,
      orderBy: { firstName: 'asc' },
    });

    res.json({ trainers });
  } catch (error) {
    next(error);
  }
};

export const getTrainer = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;

    const trainer = await prisma.trainer.findUnique({
      where: { id },
    });

    if (!trainer) {
      throw new AppError('Trainer not found', 404);
    }

    res.json({ trainer });
  } catch (error) {
    next(error);
  }
};

export const createTrainer = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const data = createTrainerSchema.parse(req.body);

    const existingTrainer = await prisma.trainer.findUnique({
      where: { email: data.email },
    });

    if (existingTrainer) {
      throw new AppError('A trainer with this email already exists', 409);
    }

    const trainer = await prisma.trainer.create({
      data: {
        ...data,
        hireDate: new Date(data.hireDate),
      },
    });

    // Audit log
    if (req.user) {
      await prisma.auditLog.create({
        data: {
          userId: req.user.id,
          action: 'CREATE',
          entity: 'Trainer',
          entityId: trainer.id,
          newValues: { email: trainer.email, specialties: trainer.specialties },
          ipAddress: req.ip,
          userAgent: req.headers['user-agent'],
        },
      });
    }

    res.status(201).json({
      message: 'Trainer created successfully',
      trainer,
    });
  } catch (error) {
    next(error);
  }
};

export const updateTrainer = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;
    const data = updateTrainerSchema.parse(req.body);

    const existingTrainer = await prisma.trainer.findUnique({
      where: { id },
    });

    if (!existingTrainer) {
      throw new AppError('Trainer not found', 404);
    }

    // Check email uniqueness
    if (data.email && data.email !== existingTrainer.email) {
      const emailExists = await prisma.trainer.findUnique({
        where: { email: data.email },
      });
      if (emailExists) {
        throw new AppError('A trainer with this email already exists', 409);
      }
    }

    const trainer = await prisma.trainer.update({
      where: { id },
      data: {
        ...data,
        hireDate: data.hireDate ? new Date(data.hireDate) : undefined,
      },
    });

    // Audit log
    if (req.user) {
      await prisma.auditLog.create({
        data: {
          userId: req.user.id,
          action: 'UPDATE',
          entity: 'Trainer',
          entityId: trainer.id,
          oldValues: existingTrainer,
          newValues: data,
          ipAddress: req.ip,
          userAgent: req.headers['user-agent'],
        },
      });
    }

    res.json({
      message: 'Trainer updated successfully',
      trainer,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteTrainer = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;

    const trainer = await prisma.trainer.findUnique({
      where: { id },
    });

    if (!trainer) {
      throw new AppError('Trainer not found', 404);
    }

    // Soft delete
    await prisma.trainer.update({
      where: { id },
      data: { isActive: false },
    });

    // Audit log
    if (req.user) {
      await prisma.auditLog.create({
        data: {
          userId: req.user.id,
          action: 'DELETE',
          entity: 'Trainer',
          entityId: id,
          ipAddress: req.ip,
          userAgent: req.headers['user-agent'],
        },
      });
    }

    res.json({ message: 'Trainer deactivated successfully' });
  } catch (error) {
    next(error);
  }
};
