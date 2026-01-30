import React, { useState, useEffect, useCallback } from 'react';
import { Search, Filter, Plus, FileText, Download, Eye } from 'lucide-react';
import AdminCard from '../components/AdminCard';
import AdminTable, { Pagination } from '../components/AdminTable';
import AdminButton from '../components/AdminButton';
import AdminInput from '../components/AdminInput';
import AdminSelect from '../components/AdminSelect';
import AdminModal from '../components/AdminModal';
import AdminAlert from '../components/AdminAlert';
import { StatusBadge } from '../components/AdminBadge';
import api from '../services/api';
import type { Invoice, Member } from '../types';

const InvoicesPage: React.FC = () => {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
  });
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  // Create invoice modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [members, setMembers] = useState<Member[]>([]);
  const [formData, setFormData] = useState({
    memberId: '',
    dueDate: '',
    taxRate: 19,
    items: [{ description: '', quantity: 1, unitPrice: 0 }],
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  // View invoice modal
  const [viewingInvoice, setViewingInvoice] = useState<Invoice | null>(null);

  const loadInvoices = useCallback(async () => {
    try {
      setIsLoading(true);
      const params: Record<string, string> = {
        page: String(pagination.page),
        limit: String(pagination.limit),
      };
      if (statusFilter !== 'ALL') params.status = statusFilter;

      const data = await api.getInvoices(params);
      setInvoices(data.invoices);
      setPagination(data.pagination);
    } catch (err: any) {
      setError(err.message || 'Failed to load invoices');
    } finally {
      setIsLoading(false);
    }
  }, [pagination.page, pagination.limit, statusFilter]);

  useEffect(() => {
    loadInvoices();
  }, [loadInvoices]);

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
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + 14);
    setFormData({
      memberId: '',
      dueDate: dueDate.toISOString().split('T')[0],
      taxRate: 19,
      items: [{ description: '', quantity: 1, unitPrice: 0 }],
    });
    setFormError('');
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setIsSubmitting(true);

    try {
      const validItems = formData.items.filter(
        (item) => item.description && item.quantity > 0 && item.unitPrice > 0
      );
      if (validItems.length === 0) {
        throw new Error('Please add at least one valid item');
      }

      await api.createInvoice({
        ...formData,
        items: validItems,
      });
      setIsModalOpen(false);
      loadInvoices();
    } catch (err: any) {
      setFormError(err.message || 'Failed to create invoice');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDownloadPDF = async (invoice: Invoice) => {
    try {
      const blob = await api.downloadInvoicePDF(invoice.id);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `invoice-${invoice.invoiceNumber}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } catch (err: any) {
      setError(err.message || 'Failed to download PDF');
    }
  };

  const addItem = () => {
    setFormData((prev) => ({
      ...prev,
      items: [...prev.items, { description: '', quantity: 1, unitPrice: 0 }],
    }));
  };

  const updateItem = (index: number, field: string, value: any) => {
    setFormData((prev) => ({
      ...prev,
      items: prev.items.map((item, i) =>
        i === index ? { ...item, [field]: value } : item
      ),
    }));
  };

  const removeItem = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== index),
    }));
  };

  const formatCurrency = (value: string | number) => {
    return new Intl.NumberFormat('de-DE', {
      style: 'currency',
      currency: 'EUR',
    }).format(typeof value === 'string' ? parseFloat(value || '0') : value);
  };

  const calculateSubtotal = () => {
    return formData.items.reduce(
      (sum, item) => sum + item.quantity * item.unitPrice,
      0
    );
  };

  const columns = [
    {
      key: 'invoiceNumber',
      header: 'Invoice #',
      render: (invoice: Invoice) => (
        <span className="font-mono text-accent">{invoice.invoiceNumber}</span>
      ),
    },
    {
      key: 'member',
      header: 'Member',
      render: (invoice: Invoice) => (
        <div>
          <p className="font-bold">
            {invoice.member?.firstName} {invoice.member?.lastName}
          </p>
          <p className="text-xs text-secondary">{invoice.member?.memberNumber}</p>
        </div>
      ),
    },
    {
      key: 'total',
      header: 'Total',
      render: (invoice: Invoice) => (
        <span className="font-black text-accent">{formatCurrency(invoice.total)}</span>
      ),
    },
    {
      key: 'createdAt',
      header: 'Created',
      render: (invoice: Invoice) =>
        new Date(invoice.createdAt).toLocaleDateString('de-DE'),
    },
    {
      key: 'dueDate',
      header: 'Due Date',
      render: (invoice: Invoice) =>
        new Date(invoice.dueDate).toLocaleDateString('de-DE'),
    },
    {
      key: 'status',
      header: 'Status',
      render: (invoice: Invoice) => <StatusBadge status={invoice.status} />,
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (invoice: Invoice) => (
        <div className="flex space-x-2">
          <button
            onClick={() => setViewingInvoice(invoice)}
            className="p-2 text-secondary hover:text-white transition-colors"
            title="View"
          >
            <Eye size={16} />
          </button>
          <button
            onClick={() => handleDownloadPDF(invoice)}
            className="p-2 text-secondary hover:text-accent transition-colors"
            title="Download PDF"
          >
            <Download size={16} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-3xl font-black tracking-tighter uppercase">Invoices</h2>
          <p className="text-secondary mt-1">Generate and manage invoices</p>
        </div>
        <AdminButton icon={<Plus size={16} />} onClick={openCreateModal}>
          Create Invoice
        </AdminButton>
      </div>

      {error && (
        <AdminAlert type="error" message={error} onClose={() => setError('')} />
      )}

      {/* Filters */}
      <AdminCard>
        <div className="flex flex-col md:flex-row gap-4">
          <div className="w-full md:w-48">
            <AdminSelect
              label="Status"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPagination((prev) => ({ ...prev, page: 1 }));
              }}
              options={[
                { value: 'ALL', label: 'All Status' },
                { value: 'UNPAID', label: 'Unpaid' },
                { value: 'PAID', label: 'Paid' },
                { value: 'OVERDUE', label: 'Overdue' },
                { value: 'CANCELLED', label: 'Cancelled' },
              ]}
            />
          </div>
        </div>
      </AdminCard>

      {/* Table */}
      <AdminTable
        columns={columns}
        data={invoices}
        keyField="id"
        isLoading={isLoading}
        emptyMessage="No invoices found"
      />

      {/* Pagination */}
      {!isLoading && invoices.length > 0 && (
        <Pagination
          page={pagination.page}
          totalPages={pagination.totalPages}
          total={pagination.total}
          limit={pagination.limit}
          onPageChange={(newPage) =>
            setPagination((prev) => ({ ...prev, page: newPage }))
          }
        />
      )}

      {/* Create Invoice Modal */}
      <AdminModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Create Invoice"
        size="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-6">
          {formError && (
            <AdminAlert
              type="error"
              message={formError}
              onClose={() => setFormError('')}
            />
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <AdminSelect
              label="Member"
              name="memberId"
              value={formData.memberId}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, memberId: e.target.value }))
              }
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
              label="Due Date"
              type="date"
              name="dueDate"
              value={formData.dueDate}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, dueDate: e.target.value }))
              }
              required
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-[10px] font-bold tracking-[0.2em] uppercase text-secondary">
                Line Items
              </label>
              <AdminButton type="button" size="sm" variant="ghost" onClick={addItem}>
                <Plus size={14} className="mr-1" /> Add Item
              </AdminButton>
            </div>
            <div className="space-y-3">
              {formData.items.map((item, index) => (
                <div key={index} className="grid grid-cols-12 gap-2 items-end">
                  <div className="col-span-5">
                    <AdminInput
                      placeholder="Description"
                      value={item.description}
                      onChange={(e) =>
                        updateItem(index, 'description', e.target.value)
                      }
                    />
                  </div>
                  <div className="col-span-2">
                    <AdminInput
                      type="number"
                      placeholder="Qty"
                      value={item.quantity}
                      onChange={(e) =>
                        updateItem(index, 'quantity', parseInt(e.target.value) || 0)
                      }
                      min={1}
                    />
                  </div>
                  <div className="col-span-3">
                    <AdminInput
                      type="number"
                      placeholder="Price"
                      value={item.unitPrice}
                      onChange={(e) =>
                        updateItem(
                          index,
                          'unitPrice',
                          parseFloat(e.target.value) || 0
                        )
                      }
                      min={0}
                      step={0.01}
                    />
                  </div>
                  <div className="col-span-2 flex items-center justify-between">
                    <span className="text-sm font-bold">
                      {formatCurrency(item.quantity * item.unitPrice)}
                    </span>
                    {formData.items.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeItem(index)}
                        className="text-secondary hover:text-red-400"
                      >
                        &times;
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Totals */}
          <div className="border-t border-subtle pt-4 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-secondary">Subtotal</span>
              <span>{formatCurrency(calculateSubtotal())}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-secondary">Tax ({formData.taxRate}%)</span>
              <span>
                {formatCurrency(calculateSubtotal() * (formData.taxRate / 100))}
              </span>
            </div>
            <div className="flex justify-between text-lg font-black">
              <span>Total</span>
              <span className="text-accent">
                {formatCurrency(
                  calculateSubtotal() * (1 + formData.taxRate / 100)
                )}
              </span>
            </div>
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
              Create Invoice
            </AdminButton>
          </div>
        </form>
      </AdminModal>

      {/* View Invoice Modal */}
      <AdminModal
        isOpen={!!viewingInvoice}
        onClose={() => setViewingInvoice(null)}
        title={`Invoice ${viewingInvoice?.invoiceNumber}`}
        size="lg"
      >
        {viewingInvoice && (
          <div className="space-y-6">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-[10px] font-bold tracking-[0.2em] uppercase text-secondary">
                  Bill To
                </p>
                <p className="font-bold text-lg">
                  {viewingInvoice.member?.firstName}{' '}
                  {viewingInvoice.member?.lastName}
                </p>
                <p className="text-secondary">{viewingInvoice.member?.email}</p>
              </div>
              <StatusBadge status={viewingInvoice.status} />
            </div>

            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-secondary">Created</p>
                <p className="font-bold">
                  {new Date(viewingInvoice.createdAt).toLocaleDateString('de-DE')}
                </p>
              </div>
              <div>
                <p className="text-secondary">Due Date</p>
                <p className="font-bold">
                  {new Date(viewingInvoice.dueDate).toLocaleDateString('de-DE')}
                </p>
              </div>
            </div>

            <div className="border border-subtle">
              <div className="bg-zinc-900/50 p-4 grid grid-cols-12 text-[10px] font-bold tracking-[0.2em] uppercase text-secondary">
                <div className="col-span-6">Description</div>
                <div className="col-span-2 text-center">Qty</div>
                <div className="col-span-2 text-right">Price</div>
                <div className="col-span-2 text-right">Total</div>
              </div>
              {(viewingInvoice.items as any[]).map((item, index) => (
                <div
                  key={index}
                  className="p-4 grid grid-cols-12 border-t border-subtle"
                >
                  <div className="col-span-6">{item.description}</div>
                  <div className="col-span-2 text-center">{item.quantity}</div>
                  <div className="col-span-2 text-right">
                    {formatCurrency(item.unitPrice)}
                  </div>
                  <div className="col-span-2 text-right font-bold">
                    {formatCurrency(item.quantity * item.unitPrice)}
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-secondary">Subtotal</span>
                <span>{formatCurrency(viewingInvoice.amount)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-secondary">Tax</span>
                <span>{formatCurrency(viewingInvoice.tax)}</span>
              </div>
              <div className="flex justify-between text-xl font-black pt-2 border-t border-subtle">
                <span>Total</span>
                <span className="text-accent">
                  {formatCurrency(viewingInvoice.total)}
                </span>
              </div>
            </div>

            <div className="flex justify-end pt-4 border-t border-subtle">
              <AdminButton
                icon={<Download size={16} />}
                onClick={() => handleDownloadPDF(viewingInvoice)}
              >
                Download PDF
              </AdminButton>
            </div>
          </div>
        )}
      </AdminModal>
    </div>
  );
};

export default InvoicesPage;
