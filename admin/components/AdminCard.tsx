import React from 'react';

interface AdminCardProps {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
}

const AdminCard: React.FC<AdminCardProps> = ({
  children,
  className = '',
  hover = false,
}) => {
  return (
    <div
      className={`
        bg-black/40 border border-subtle p-6
        ${hover ? 'hover:border-white transition-colors cursor-pointer' : ''}
        ${className}
      `}
    >
      {children}
    </div>
  );
};

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon?: React.ReactNode;
  trend?: 'up' | 'down' | 'neutral';
  trendValue?: string;
  accentColor?: boolean;
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  subtitle,
  icon,
  trend,
  trendValue,
  accentColor = false,
}) => {
  return (
    <AdminCard className="relative overflow-hidden group hover:border-accent transition-colors">
      <div className="flex justify-between items-start">
        <div>
          <p className="text-[10px] font-bold tracking-[0.2em] uppercase text-secondary mb-2">
            {title}
          </p>
          <p className={`text-4xl font-black tracking-tighter ${accentColor ? 'text-accent' : 'text-white'}`}>
            {value}
          </p>
          {subtitle && (
            <p className="text-xs text-secondary mt-1">{subtitle}</p>
          )}
          {trend && trendValue && (
            <div className={`flex items-center mt-2 text-xs font-bold ${
              trend === 'up' ? 'text-green-500' : trend === 'down' ? 'text-red-500' : 'text-secondary'
            }`}>
              {trend === 'up' && <span className="mr-1">+</span>}
              {trend === 'down' && <span className="mr-1">-</span>}
              {trendValue}
            </div>
          )}
        </div>
        {icon && (
          <div className="text-accent opacity-60 group-hover:opacity-100 transition-opacity">
            {icon}
          </div>
        )}
      </div>
      <div className="absolute bottom-0 left-0 w-full h-1 bg-accent/20 group-hover:bg-accent/40 transition-colors" />
    </AdminCard>
  );
};

export default AdminCard;
