import React from 'react';
import { AlertCircle, CheckCircle, XCircle, Info, X } from 'lucide-react';

interface AdminAlertProps {
  type?: 'info' | 'success' | 'warning' | 'error';
  title?: string;
  message: string;
  onClose?: () => void;
  className?: string;
}

const AdminAlert: React.FC<AdminAlertProps> = ({
  type = 'info',
  title,
  message,
  onClose,
  className = '',
}) => {
  const types = {
    info: {
      bg: 'bg-blue-900/30 border-blue-800',
      icon: <Info className="text-blue-400" size={20} />,
      titleColor: 'text-blue-400',
    },
    success: {
      bg: 'bg-green-900/30 border-green-800',
      icon: <CheckCircle className="text-green-400" size={20} />,
      titleColor: 'text-green-400',
    },
    warning: {
      bg: 'bg-yellow-900/30 border-yellow-800',
      icon: <AlertCircle className="text-yellow-400" size={20} />,
      titleColor: 'text-yellow-400',
    },
    error: {
      bg: 'bg-red-900/30 border-red-800',
      icon: <XCircle className="text-red-400" size={20} />,
      titleColor: 'text-red-400',
    },
  };

  const { bg, icon, titleColor } = types[type];

  return (
    <div className={`${bg} border p-4 flex items-start space-x-3 ${className}`}>
      <div className="shrink-0 mt-0.5">{icon}</div>
      <div className="flex-1">
        {title && (
          <p className={`text-sm font-bold uppercase tracking-wider ${titleColor} mb-1`}>
            {title}
          </p>
        )}
        <p className="text-sm text-secondary">{message}</p>
      </div>
      {onClose && (
        <button
          onClick={onClose}
          className="shrink-0 text-secondary hover:text-white transition-colors"
        >
          <X size={18} />
        </button>
      )}
    </div>
  );
};

export default AdminAlert;
