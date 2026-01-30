import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  CreditCard,
  FileText,
  UserCog,
  Dumbbell,
  Settings,
  LogOut,
  Menu,
  X,
  Bell,
  ChevronRight,
  Package,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { FENRIZ_LOGO_URL } from '../../constants';

interface AdminLayoutProps {
  children: React.ReactNode;
}

const AdminLayout: React.FC<AdminLayoutProps> = ({ children }) => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const navItems = [
    { path: '/admin/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { path: '/admin/members', icon: Users, label: 'Members' },
    { path: '/admin/plans', icon: Package, label: 'Plans' },
    { path: '/admin/payments', icon: CreditCard, label: 'Payments' },
    { path: '/admin/invoices', icon: FileText, label: 'Invoices' },
    { path: '/admin/staff', icon: UserCog, label: 'Staff' },
    { path: '/admin/trainers', icon: Dumbbell, label: 'Trainers' },
  ];

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login');
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white flex">
      {/* Sidebar */}
      <aside
        className={`
          fixed inset-y-0 left-0 z-50 w-64 bg-[#0f0f0f] border-r border-subtle
          transform transition-transform duration-300 lg:translate-x-0
          ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
        `}
      >
        {/* Logo */}
        <div className="p-6 border-b border-subtle">
          <Link to="/admin/dashboard" className="flex items-center space-x-3">
            <img src={FENRIZ_LOGO_URL} alt="Fenriz" className="h-8 w-auto" />
            <span className="text-[10px] font-bold tracking-[0.2em] uppercase text-accent">
              Admin
            </span>
          </Link>
        </div>

        {/* Navigation */}
        <nav className="p-4 space-y-1">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path ||
              (item.path !== '/admin/dashboard' && location.pathname.startsWith(item.path));
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setIsSidebarOpen(false)}
                className={`
                  flex items-center space-x-3 px-4 py-3 text-sm font-medium
                  transition-all group
                  ${isActive
                    ? 'bg-accent/10 text-accent border-l-2 border-accent'
                    : 'text-secondary hover:text-white hover:bg-white/5 border-l-2 border-transparent'
                  }
                `}
              >
                <item.icon size={18} className={isActive ? 'text-accent' : 'group-hover:text-white'} />
                <span className="tracking-wide">{item.label}</span>
                {isActive && <ChevronRight size={14} className="ml-auto" />}
              </Link>
            );
          })}
        </nav>

        {/* User section */}
        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-subtle">
          <div className="flex items-center space-x-3 px-4 py-3 mb-2">
            <div className="w-10 h-10 bg-accent/20 rounded-full flex items-center justify-center">
              <span className="text-accent font-bold text-sm">
                {user?.firstName?.[0]}{user?.lastName?.[0]}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold truncate">
                {user?.firstName} {user?.lastName}
              </p>
              <p className="text-[10px] text-secondary uppercase tracking-wider">
                {user?.role}
              </p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center space-x-3 px-4 py-3 text-sm text-secondary hover:text-red-400 hover:bg-red-500/10 transition-colors"
          >
            <LogOut size={18} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Mobile overlay */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-black/80 z-40 lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Main content */}
      <div className="flex-1 lg:ml-64">
        {/* Header */}
        <header className="sticky top-0 z-30 bg-[#0a0a0a]/95 backdrop-blur-md border-b border-subtle">
          <div className="flex items-center justify-between px-6 py-4">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                className="lg:hidden p-2 text-secondary hover:text-white"
              >
                {isSidebarOpen ? <X size={24} /> : <Menu size={24} />}
              </button>
              <h1 className="text-lg font-bold tracking-tight">
                {navItems.find(item =>
                  location.pathname === item.path ||
                  (item.path !== '/admin/dashboard' && location.pathname.startsWith(item.path))
                )?.label || 'Admin'}
              </h1>
            </div>

            <div className="flex items-center space-x-4">
              <button className="relative p-2 text-secondary hover:text-white transition-colors">
                <Bell size={20} />
                <span className="absolute top-1 right-1 w-2 h-2 bg-accent rounded-full" />
              </button>
              <Link
                to="/"
                target="_blank"
                className="text-[10px] font-bold tracking-[0.2em] uppercase text-secondary hover:text-white border border-subtle px-4 py-2 hover:border-white transition-colors"
              >
                View Site
              </Link>
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="p-6">{children}</main>
      </div>
    </div>
  );
};

export default AdminLayout;
