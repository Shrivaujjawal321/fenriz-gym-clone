import React, { useState, useEffect, useCallback } from 'react';
import { Search, Filter, Plus, CreditCard, DollarSign, TrendingUp } from 'lucide-react';
import AdminCard, { StatCard } from '../components/AdminCard';
import AdminTable, { Pagination } from '../components/AdminTable';
import AdminButton from '../components/AdminButton';
import AdminInput from '../components/AdminInput';
import AdminSelect from '../components/AdminSelect';
import AdminModal from '../components/AdminModal';
import AdminAlert from '../components/AdminAlert';
import { StatusBadge } from '../components/AdminBadge';
import api from '../services/api';
import type { Payment, Member } from '../types';

const PaymentsPage: React.FC = () => {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
  });
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [methodFilter, setMethodFilter] = useState('ALL');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  // Create payment modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [members, setMembers] = useState<Member[]>([]);
  const [formData, setFormData] = useState({
    memberId: '',
    amount: 0,
    paymentMethod: 'CARD',
    reference: '',
    notes: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  const loadPayments = useCallback(async () => {
    try {
      setIsLoading(true);
      const params: Record<string, string> = {
        page: String(pagination.page),
        limit: String(pagination.limit),
      };
      if (statusFilter !== 'ALL') params.status = statusFilter;
      if (methodFilter !== 'ALL') params.paymentMethod = methodFilter;
      if (startDate) params.startDate = startDate;
      if (endDate) params.endDate = endDate;

      const data = await api.getPayments(params);
      setPayments(data.payments);
      setPagination(data.pagination);
    } catch (err: any) {
      setError(err.message || 'Failed to load payments');
    } finally {
      setIsLoading(false);
    }
  }, [pagination.page, pagination.limit, statusFilter, methodFilter, startDate, endDate]);

  useEffect(() => {
    loadPayments();
  }, [loadPayments]);

  const loadMembers = async () => {
    try {
      const data = await api.getMembers({ limit: '100', status: 'ACTIVE' });
      setMembers(data.members);
    } catch (err) {
      console.error('Failed to load members:', err);
    }
  };

  const openCreateModal = () => {
    loadMembers();
    setFormData({
      memberId: '',
      amount: 0,
      paymentMethod: 'CARD',
      reference: '',
      notes: '',
    });
    setFormError('');
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setIsSubmitting(true);

    try {
      await api.createPayment(formData);
      setIsModalOpen(false);
      loadPayments();
    } catch (err: any) {
      setFormError(err.message || 'Failed to create payment');
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatCurrency = (value: string) => {
    return new Intl.NumberFormat('de-DE', {
      style: 'currency',
      currency: 'EUR',
    }).format(parseFloat(value || '0'));
  };

  // Calculate totals
  const totalAmount = payments.reduce(
    (sum, p) => sum + (p.status === 'COMPLETED' ? parseFloat(p.amount) : 0),
    0
  );

  const columns = [
    {
      key: 'paymentDate',
      header: 'Date',
      render: (payment: Payment) => (
        <span className="font-mono text-sm">
          {new Date(payment.paymentDate).toLocaleDateString('de-DE')}
        </span>
      ),
    },
    {
      key: 'member',
      header: 'Member',
      render: (payment: Payment) => (
        <div>
          <p className="font-bold">
            {payment.member?.firstName} {payment.member?.lastName}
          </p>
          <p className="text-xs text-secondary">{payment.member?.memberNumber}</p>
        </div>
      ),
    },
    {
      key: 'amount',
      header: 'Amount',
      render: (payment: Payment) => (
        <span className="font-black text-accent">{formatCurrency(payment.amount)}</span>
      ),
    },
    {
      key: 'paymentMethod',
      header: 'Method',
      render: (payment: Payment) => (
        <span className="text-[10px] font-bold tracking-wider uppercase">
          {payment.paymentMethod}
        </span>
      ),
    },
    {
      key: 'reference',
      header: 'Reference',
      render: (payment: Payment) =>
        payment.reference || <span className="text-secondary">-</span>,
    },
    {
      key: 'invoice',
      header: 'Invoice',
      render: (payment: Payment) =>
        payment.invoice?.invoiceNumber || <span className="text-secondary">-</span>,
    },
    {
      key: 'status',
      header: 'Status',
      render: (payment: Payment) => <StatusBadge status={payment.status} />,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-3xl font-black tracking-tighter uppercase">Payments</h2>
          <p className="text-secondary mt-1">Track and manage all payment transactions</p>
        </div>
        <AdminButton icon={<Plus size={16} />} onClick={openCreateModal}>
          Record Payment
        </AdminButton>
      </div>

      {error && (
        <AdminAlert type="error" message={error} onClose={() => setError('')} />
      )}

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard
          title="Total Payments"
          value={pagination.total}
          icon={<CreditCard size={32} />}
        />
        <StatCard
          title="Completed Value"
          value={formatCurrency(String(totalAmount))}
          icon={<DollarSign size={32} />}
          accentColor
        />
        <StatCard
          title="This Page Total"
          value={formatCurrency(
            String(
              payments.reduce((sum, p) => sum + parseFloat(p.amount), 0)
            )
          )}
          icon={<TrendingUp size={32} />}
        />
      </div>

      {/* Filters */}
      <AdminCard>
        <div className="flex flex-col lg:flex-row gap-4">
          <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <AdminSelect
              label="Status"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPagination(prev => ({ ...prev, page: 1 }));
              }}
              options={[
                { value: 'ALL', label: 'All Status' },
                { value: 'COMPLETED', label: 'Completed' },
                { value: 'PENDING', label: 'Pending' },
                { value: 'FAILED', label: 'Failed' },
                { value: 'REFUNDED', label: 'Refunded' },
              ]}
            />
            <AdminSelect
              label="Method"
              value={methodFilter}
              onChange={(e) => {
                setMethodFilter(e.target.value);
                setPagination(prev => ({ ...prev, page: 1 }));
              }}
              options={[
                { value: 'ALL', label: 'All Methods' },
                { value: 'CARD', label: 'Card' },
                { value: 'CASH', label: 'Cash' },
                { value: 'BANK_TRANSFER', label: 'Bank Transfer' },
                { value: 'SEPA', label: 'SEPA' },
              ]}
            />
            <AdminInput
              label="Start Date"
              type="date"
              value={startDate}
              onChange={(e) => {
                setStartDate(e.target.value);
                setPagination(prev => ({ ...prev, page: 1 }));
              }}
            />
            <AdminInput
              label="End Date"
              type="date"
              value={endDate}
              onChange={(e) => {
                setEndDate(e.target.value);
                setPagination(prev => ({ ...prev, page: 1 }));
              }}
            />
          </div>
        </div>
      </AdminCard>

      {/* Table */}
      <AdminTable
        columns={columns}
        data={payments}
        keyField="id"
        isLoading={isLoading}
        emptyMessage="No payments found"
      />

      {/* Pagination */}
      {!isLoading && payments.length > 0 && (
        <Pagination
          page={pagination.page}
          totalPages={pagination.totalPages}
          total={pagination.total}
          limit={pagination.limit}
          onPageChange={(newPage) => setPagination(prev => ({ ...prev, page: newPage }))}
        />
      )}

      {/* Create Payment Modal */}
      <AdminModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Record Payment"
      >
        <form onSubmit={handleSubmit} className="space-y-6">
          {formError && (
            <AdminAlert type="error" message={formError} onClose={() => setFormError('')} />
          )}

          <AdminSelect
            label="Member"
            name="memberId"
            value={formData.memberId}
            onChange={(e) => setFormData(prev => ({ ...prev, memberId: e.target.value }))}
            options={[
              { value: '', label: 'Select member' },
              ...members.map((m) => ({
                value: m.id,
                label: `${m.firstName} ${m.lastName} (${m.memberNumber})`,
              })),
            ]}
            required
          />

          <AdminInput
            label="Amount (EUR)"
            type="number"
            name="amount"
            value={formData.amount}
            onChange={(e) => setFormData(prev => ({ ...prev, amount: parseFloat(e.target.value) || 0 }))}
            min={0}
            step={0.01}
            required
          />

          <AdminSelect
            label="Payment Method"
            name="paymentMethod"
            value={formData.paymentMethod}
            onChange={(e) => setFormData(prev => ({ ...prev, paymentMethod: e.target.value }))}
            options={[
              { value: 'CARD', label: 'Card' },
              { value: 'CASH', label: 'Cash' },
              { value: 'BANK_TRANSFER', label: 'Bank Transfer' },
              { value: 'SEPA', label: 'SEPA' },
            ]}
          />

          <AdminInput
            label="Reference (optional)"
            name="reference"
            value={formData.reference}
            onChange={(e) => setFormData(prev => ({ ...prev, reference: e.target.value }))}
            placeholder="Transaction ID, receipt number, etc."
          />

          <div>
            <label className="block text-[10px] font-bold tracking-[0.2em] uppercase text-secondary mb-2">
              Notes (optional)
            </label>
            <textarea
              name="notes"
              value={formData.notes}
              onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
              rows={2}
              className="w-full bg-black border border-subtle px-4 py-3 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-accent transition-colors"
            />
          </div>

          <div className="flex justify-end space-x-4 pt-4 border-t border-subtle">
            <AdminButton
              type="button"
              variant="secondary"
              onClick={() => setIsModalOpen(false)}
            >
              Cancel
            </AdminButton>
            <AdminButton type="submit" isLoading={isSubmitting}>
              Record Payment
            </AdminButton>
          </div>
        </form>
      </AdminModal>
    </div>
  );
};

export default PaymentsPage;
