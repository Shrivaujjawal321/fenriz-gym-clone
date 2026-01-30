import React from 'react';

interface AdminBadgeProps {
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info';
  children: React.ReactNode;
  className?: string;
}

const AdminBadge: React.FC<AdminBadgeProps> = ({
  variant = 'default',
  children,
  className = '',
}) => {
  const variants = {
    default: 'bg-zinc-800 text-secondary border-zinc-700',
    success: 'bg-green-900/50 text-green-400 border-green-800',
    warning: 'bg-yellow-900/50 text-yellow-400 border-yellow-800',
    danger: 'bg-red-900/50 text-red-400 border-red-800',
    info: 'bg-accent/20 text-accent border-accent/50',
  };

  return (
    <span
      className={`
        inline-flex items-center px-3 py-1 text-[9px] font-bold tracking-[0.15em] uppercase
        border rounded-sm ${variants[variant]} ${className}
      `}
    >
      {children}
    </span>
  );
};

// Status-specific badges
export const StatusBadge: React.FC<{ status: string }> = ({ status }) => {
  const statusVariants: Record<string, 'success' | 'warning' | 'danger' | 'default'> = {
    ACTIVE: 'success',
    COMPLETED: 'success',
    PAID: 'success',
    INACTIVE: 'default',
    EXPIRED: 'danger',
    SUSPENDED: 'warning',
    PENDING: 'warning',
    UNPAID: 'warning',
    OVERDUE: 'danger',
    FAILED: 'danger',
    REFUNDED: 'info',
    CANCELLED: 'default',
    FROZEN: 'info',
  };

  return (
    <AdminBadge variant={statusVariants[status] || 'default'}>
      {status}
    </AdminBadge>
  );
};

export default AdminBadge;
