import { Response, NextFunction } from 'express';
import { AuthRequest } from './auth.js';

type Role = 'ADMIN' | 'MANAGER' | 'STAFF' | 'TRAINER';

const roleHierarchy: Record<Role, number> = {
  ADMIN: 4,
  MANAGER: 3,
  STAFF: 2,
  TRAINER: 1,
};

export const requireRole = (...allowedRoles: Role[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }

    const userRole = req.user.role as Role;

    if (!allowedRoles.includes(userRole)) {
      res.status(403).json({
        error: 'Access denied. Insufficient permissions.',
        required: allowedRoles,
        current: userRole
      });
      return;
    }

    next();
  };
};

export const requireMinRole = (minRole: Role) => {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }

    const userRole = req.user.role as Role;
    const userRoleLevel = roleHierarchy[userRole];
    const minRoleLevel = roleHierarchy[minRole];

    if (userRoleLevel < minRoleLevel) {
      res.status(403).json({
        error: 'Access denied. Insufficient role level.',
        required: minRole,
        current: userRole
      });
      return;
    }

    next();
  };
};

// Permission-based access control
type Permission =
  | 'members:read' | 'members:write' | 'members:delete'
  | 'plans:read' | 'plans:write' | 'plans:delete'
  | 'payments:read' | 'payments:write'
  | 'invoices:read' | 'invoices:write'
  | 'staff:read' | 'staff:write' | 'staff:delete'
  | 'trainers:read' | 'trainers:write' | 'trainers:delete'
  | 'reports:read'
  | 'settings:read' | 'settings:write';

const rolePermissions: Record<Role, Permission[]> = {
  ADMIN: [
    'members:read', 'members:write', 'members:delete',
    'plans:read', 'plans:write', 'plans:delete',
    'payments:read', 'payments:write',
    'invoices:read', 'invoices:write',
    'staff:read', 'staff:write', 'staff:delete',
    'trainers:read', 'trainers:write', 'trainers:delete',
    'reports:read',
    'settings:read', 'settings:write',
  ],
  MANAGER: [
    'members:read', 'members:write',
    'plans:read', 'plans:write',
    'payments:read', 'payments:write',
    'invoices:read', 'invoices:write',
    'staff:read',
    'trainers:read', 'trainers:write',
    'reports:read',
    'settings:read',
  ],
  STAFF: [
    'members:read', 'members:write',
    'plans:read',
    'payments:read', 'payments:write',
    'invoices:read',
    'trainers:read',
  ],
  TRAINER: [
    'members:read',
    'plans:read',
  ],
};

export const requirePermission = (...permissions: Permission[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }

    const userRole = req.user.role as Role;
    const userPermissions = rolePermissions[userRole];

    const hasAllPermissions = permissions.every(p => userPermissions.includes(p));

    if (!hasAllPermissions) {
      res.status(403).json({
        error: 'Access denied. Missing required permissions.',
        required: permissions,
        available: userPermissions
      });
      return;
    }

    next();
  };
};
