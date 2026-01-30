import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  UserCheck,
  UserX,
  Clock,
  DollarSign,
  TrendingUp,
  AlertTriangle,
  ChevronRight,
  Dumbbell,
  UserCog,
  Package,
} from 'lucide-react';
import AdminCard, { StatCard } from '../components/AdminCard';
import AdminTable from '../components/AdminTable';
import AdminButton from '../components/AdminButton';
import AdminAlert from '../components/AdminAlert';
import { StatusBadge } from '../components/AdminBadge';
import api from '../services/api';
import type { DashboardSummary, Member, Payment } from '../types';

const AdminDashboard: React.FC = () => {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [expiringMembers, setExpiringMembers] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      setIsLoading(true);
      const [summaryData, expiringData] = await Promise.all([
        api.getDashboardSummary(),
        api.getExpiringMembers(7),
      ]);
      setSummary(summaryData);
      setExpiringMembers(expiringData.memberships || []);
    } catch (err: any) {
      setError(err.message || 'Failed to load dashboard');
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="flex flex-col items-center space-y-4">
          <div className="w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin" />
          <p className="text-secondary text-sm">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <AdminAlert
        type="error"
        title="Error"
        message={error}
        onClose={() => setError('')}
      />
    );
  }

  const formatCurrency = (value: string) => {
    return new Intl.NumberFormat('de-DE', {
      style: 'currency',
      currency: 'EUR',
    }).format(parseFloat(value || '0'));
  };

  return (
    <div className="space-y-8">
      {/* Welcome section */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-3xl font-black tracking-tighter uppercase">Dashboard</h2>
          <p className="text-secondary mt-1">Welcome back! Here is what is happening today.</p>
        </div>
        <div className="mt-4 md:mt-0 flex space-x-3">
          <Link to="/admin/members">
            <AdminButton icon={<Users size={16} />}>
              Add Member
            </AdminButton>
          </Link>
        </div>
      </div>

      {/* Expiring members alert */}
      {expiringMembers.length > 0 && (
        <AdminAlert
          type="warning"
          title="Attention Required"
          message={`${expiringMembers.length} member(s) have memberships expiring in the next 7 days.`}
        />
      )}

      {/* Stats grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Members"
          value={summary?.members.total || 0}
          icon={<Users size={32} />}
        />
        <StatCard
          title="Active Members"
          value={summary?.members.active || 0}
          subtitle={`${Math.round(((summary?.members.active || 0) / (summary?.members.total || 1)) * 100)}% of total`}
          icon={<UserCheck size={32} />}
          accentColor
        />
        <StatCard
          title="Expiring Soon"
          value={summary?.expiring.in7Days || 0}
          subtitle="Next 7 days"
          icon={<Clock size={32} />}
        />
        <StatCard
          title="Expired"
          value={summary?.members.expired || 0}
          icon={<UserX size={32} />}
        />
      </div>

      {/* Revenue cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <AdminCard className="bg-accent/5 border-accent/30">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[10px] font-bold tracking-[0.2em] uppercase text-secondary mb-2">
                Today's Revenue
              </p>
              <p className="text-4xl font-black tracking-tighter text-accent">
                {formatCurrency(summary?.revenue.today || '0')}
              </p>
            </div>
            <div className="w-16 h-16 bg-accent/20 rounded-full flex items-center justify-center">
              <DollarSign className="text-accent" size={32} />
            </div>
          </div>
        </AdminCard>

        <AdminCard>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[10px] font-bold tracking-[0.2em] uppercase text-secondary mb-2">
                This Month
              </p>
              <p className="text-4xl font-black tracking-tighter">
                {formatCurrency(summary?.revenue.thisMonth || '0')}
              </p>
            </div>
            <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center">
              <TrendingUp className="text-white" size={32} />
            </div>
          </div>
        </AdminCard>
      </div>

      {/* Quick stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <AdminCard hover>
          <Link to="/admin/plans" className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-accent/20 rounded-full flex items-center justify-center">
                <Package className="text-accent" size={24} />
              </div>
              <div>
                <p className="text-2xl font-black">{summary?.counts.plans || 0}</p>
                <p className="text-[10px] font-bold tracking-[0.2em] uppercase text-secondary">
                  Active Plans
                </p>
              </div>
            </div>
            <ChevronRight className="text-secondary" size={20} />
          </Link>
        </AdminCard>

        <AdminCard hover>
          <Link to="/admin/trainers" className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-accent/20 rounded-full flex items-center justify-center">
                <Dumbbell className="text-accent" size={24} />
              </div>
              <div>
                <p className="text-2xl font-black">{summary?.counts.trainers || 0}</p>
                <p className="text-[10px] font-bold tracking-[0.2em] uppercase text-secondary">
                  Trainers
                </p>
              </div>
            </div>
            <ChevronRight className="text-secondary" size={20} />
          </Link>
        </AdminCard>

        <AdminCard hover>
          <Link to="/admin/staff" className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-accent/20 rounded-full flex items-center justify-center">
                <UserCog className="text-accent" size={24} />
              </div>
              <div>
                <p className="text-2xl font-black">{summary?.counts.staff || 0}</p>
                <p className="text-[10px] font-bold tracking-[0.2em] uppercase text-secondary">
                  Staff Members
                </p>
              </div>
            </div>
            <ChevronRight className="text-secondary" size={20} />
          </Link>
        </AdminCard>
      </div>

      {/* Recent data */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Members */}
        <AdminCard>
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-black tracking-tighter uppercase">Recent Members</h3>
            <Link
              to="/admin/members"
              className="text-[10px] font-bold tracking-[0.2em] uppercase text-accent hover:text-white transition-colors"
            >
              View All
            </Link>
          </div>
          <div className="space-y-4">
            {summary?.recent.members.map((member: Member) => (
              <Link
                key={member.id}
                to={`/admin/members/${member.id}`}
                className="flex items-center justify-between p-4 bg-black/40 border border-subtle hover:border-accent transition-colors"
              >
                <div className="flex items-center space-x-4">
                  <div className="w-10 h-10 bg-accent/20 rounded-full flex items-center justify-center">
                    <span className="text-accent font-bold text-sm">
                      {member.firstName[0]}{member.lastName[0]}
                    </span>
                  </div>
                  <div>
                    <p className="font-bold">{member.firstName} {member.lastName}</p>
                    <p className="text-xs text-secondary">{member.memberNumber}</p>
                  </div>
                </div>
                <StatusBadge status={member.status} />
              </Link>
            ))}
          </div>
        </AdminCard>

        {/* Recent Payments */}
        <AdminCard>
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-black tracking-tighter uppercase">Recent Payments</h3>
            <Link
              to="/admin/payments"
              className="text-[10px] font-bold tracking-[0.2em] uppercase text-accent hover:text-white transition-colors"
            >
              View All
            </Link>
          </div>
          <div className="space-y-4">
            {summary?.recent.payments.map((payment: Payment) => (
              <div
                key={payment.id}
                className="flex items-center justify-between p-4 bg-black/40 border border-subtle"
              >
                <div>
                  <p className="font-bold">
                    {payment.member?.firstName} {payment.member?.lastName}
                  </p>
                  <p className="text-xs text-secondary">
                    {new Date(payment.paymentDate).toLocaleDateString('de-DE')}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-black text-accent">
                    {formatCurrency(payment.amount)}
                  </p>
                  <p className="text-[10px] text-secondary uppercase">{payment.paymentMethod}</p>
                </div>
              </div>
            ))}
          </div>
        </AdminCard>
      </div>

      {/* Expiring members list */}
      {expiringMembers.length > 0 && (
        <AdminCard>
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-3">
              <AlertTriangle className="text-yellow-400" size={24} />
              <h3 className="text-lg font-black tracking-tighter uppercase">
                Memberships Expiring Soon
              </h3>
            </div>
          </div>
          <AdminTable
            columns={[
              {
                key: 'member',
                header: 'Member',
                render: (item) => (
                  <div>
                    <p className="font-bold">{item.member.firstName} {item.member.lastName}</p>
                    <p className="text-xs text-secondary">{item.member.memberNumber}</p>
                  </div>
                ),
              },
              {
                key: 'plan',
                header: 'Plan',
                render: (item) => item.plan?.name,
              },
              {
                key: 'endDate',
                header: 'Expires',
                render: (item) => new Date(item.endDate).toLocaleDateString('de-DE'),
              },
              {
                key: 'daysUntilExpiry',
                header: 'Days Left',
                render: (item) => (
                  <span className={`font-bold ${item.daysUntilExpiry <= 3 ? 'text-red-400' : 'text-yellow-400'}`}>
                    {item.daysUntilExpiry} days
                  </span>
                ),
              },
              {
                key: 'contact',
                header: 'Contact',
                render: (item) => (
                  <div className="text-sm">
                    <p>{item.member.email}</p>
                    <p className="text-secondary">{item.member.phone}</p>
                  </div>
                ),
              },
            ]}
            data={expiringMembers}
            keyField="id"
          />
        </AdminCard>
      )}
    </div>
  );
};

export default AdminDashboard;
