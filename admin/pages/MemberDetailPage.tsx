import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Edit,
  Trash2,
  Plus,
  Mail,
  Phone,
  Calendar,
  MapPin,
  User,
  AlertCircle,
  CreditCard,
  FileText,
} from 'lucide-react';
import AdminCard from '../components/AdminCard';
import AdminButton from '../components/AdminButton';
import AdminTable from '../components/AdminTable';
import AdminModal from '../components/AdminModal';
import AdminInput from '../components/AdminInput';
import AdminSelect from '../components/AdminSelect';
import AdminAlert from '../components/AdminAlert';
import { StatusBadge } from '../components/AdminBadge';
import api from '../services/api';
import type { Member, MembershipHistory, MembershipPlan, Payment, Invoice } from '../types';

const MemberDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [member, setMember] = useState<Member | null>(null);
  const [memberships, setMemberships] = useState<MembershipHistory[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [plans, setPlans] = useState<MembershipPlan[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  // Modal states
  const [isAddMembershipOpen, setIsAddMembershipOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  // Form states
  const [membershipForm, setMembershipForm] = useState({
    planId: '',
    startDate: new Date().toISOString().split('T')[0],
  });
  const [editForm, setEditForm] = useState<Partial<Member>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (id) {
      loadMemberData();
      loadPlans();
    }
  }, [id]);

  const loadMemberData = async () => {
    try {
      setIsLoading(true);
      const data = await api.getMember(id!);
      setMember(data.member);
      setMemberships(data.member.memberships || []);
      setPayments(data.member.payments || []);
      setInvoices(data.member.invoices || []);
      setEditForm({
        firstName: data.member.firstName,
        lastName: data.member.lastName,
        email: data.member.email,
        phone: data.member.phone,
        dateOfBirth: data.member.dateOfBirth?.split('T')[0],
        gender: data.member.gender,
        address: data.member.address,
        city: data.member.city,
        postalCode: data.member.postalCode,
        emergencyContact: data.member.emergencyContact,
        emergencyPhone: data.member.emergencyPhone,
        notes: data.member.notes,
        status: data.member.status,
      });
    } catch (err: any) {
      setError(err.message || 'Failed to load member');
    } finally {
      setIsLoading(false);
    }
  };

  const loadPlans = async () => {
    try {
      const data = await api.getPlans();
      setPlans(data.plans);
    } catch (err) {
      console.error('Failed to load plans:', err);
    }
  };

  const handleAddMembership = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setIsSubmitting(true);

    try {
      await api.addMembership(id!, membershipForm);
      setIsAddMembershipOpen(false);
      loadMemberData();
    } catch (err: any) {
      setFormError(err.message || 'Failed to add membership');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdateMember = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setIsSubmitting(true);

    try {
      await api.updateMember(id!, editForm);
      setIsEditOpen(false);
      loadMemberData();
    } catch (err: any) {
      setFormError(err.message || 'Failed to update member');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteMember = async () => {
    setIsSubmitting(true);
    try {
      await api.deleteMember(id!);
      navigate('/admin/members');
    } catch (err: any) {
      setFormError(err.message || 'Failed to delete member');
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

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (error || !member) {
    return (
      <div className="space-y-4">
        <AdminAlert type="error" message={error || 'Member not found'} />
        <AdminButton variant="secondary" onClick={() => navigate('/admin/members')}>
          <ArrowLeft size={16} className="mr-2" /> Back to Members
        </AdminButton>
      </div>
    );
  }

  const activeMembership = memberships.find(m => m.status === 'ACTIVE');

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="flex items-center space-x-4">
          <button
            onClick={() => navigate('/admin/members')}
            className="p-2 border border-subtle hover:border-white transition-colors"
          >
            <ArrowLeft size={20} />
          </button>
          <div>
            <div className="flex items-center space-x-3">
              <h2 className="text-3xl font-black tracking-tighter uppercase">
                {member.firstName} {member.lastName}
              </h2>
              <StatusBadge status={member.status} />
            </div>
            <p className="text-secondary font-mono">{member.memberNumber}</p>
          </div>
        </div>
        <div className="flex space-x-3">
          <AdminButton
            variant="secondary"
            icon={<Edit size={16} />}
            onClick={() => setIsEditOpen(true)}
          >
            Edit
          </AdminButton>
          <AdminButton
            variant="danger"
            icon={<Trash2 size={16} />}
            onClick={() => setIsDeleteOpen(true)}
          >
            Deactivate
          </AdminButton>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main info */}
        <div className="lg:col-span-2 space-y-6">
          {/* Contact info */}
          <AdminCard>
            <h3 className="text-lg font-black tracking-tighter uppercase mb-6">
              Contact Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="flex items-center space-x-3">
                <Mail className="text-accent" size={20} />
                <div>
                  <p className="text-[10px] font-bold tracking-[0.2em] uppercase text-secondary">
                    Email
                  </p>
                  <p>{member.email}</p>
                </div>
              </div>
              <div className="flex items-center space-x-3">
                <Phone className="text-accent" size={20} />
                <div>
                  <p className="text-[10px] font-bold tracking-[0.2em] uppercase text-secondary">
                    Phone
                  </p>
                  <p>{member.phone || '-'}</p>
                </div>
              </div>
              <div className="flex items-center space-x-3">
                <Calendar className="text-accent" size={20} />
                <div>
                  <p className="text-[10px] font-bold tracking-[0.2em] uppercase text-secondary">
                    Date of Birth
                  </p>
                  <p>
                    {member.dateOfBirth
                      ? new Date(member.dateOfBirth).toLocaleDateString('de-DE')
                      : '-'}
                  </p>
                </div>
              </div>
              <div className="flex items-center space-x-3">
                <User className="text-accent" size={20} />
                <div>
                  <p className="text-[10px] font-bold tracking-[0.2em] uppercase text-secondary">
                    Gender
                  </p>
                  <p>{member.gender || '-'}</p>
                </div>
              </div>
              <div className="flex items-start space-x-3 md:col-span-2">
                <MapPin className="text-accent shrink-0" size={20} />
                <div>
                  <p className="text-[10px] font-bold tracking-[0.2em] uppercase text-secondary">
                    Address
                  </p>
                  <p>
                    {member.address
                      ? `${member.address}, ${member.postalCode} ${member.city}`
                      : '-'}
                  </p>
                </div>
              </div>
              <div className="flex items-center space-x-3">
                <AlertCircle className="text-accent" size={20} />
                <div>
                  <p className="text-[10px] font-bold tracking-[0.2em] uppercase text-secondary">
                    Emergency Contact
                  </p>
                  <p>{member.emergencyContact || '-'}</p>
                  <p className="text-secondary text-sm">{member.emergencyPhone}</p>
                </div>
              </div>
            </div>
          </AdminCard>

          {/* Membership History */}
          <AdminCard>
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-black tracking-tighter uppercase">
                Membership History
              </h3>
              <AdminButton
                size="sm"
                icon={<Plus size={14} />}
                onClick={() => setIsAddMembershipOpen(true)}
              >
                Add Membership
              </AdminButton>
            </div>
            <AdminTable
              columns={[
                {
                  key: 'plan',
                  header: 'Plan',
                  render: (m: MembershipHistory) => (
                    <span className="font-bold">{m.plan?.name}</span>
                  ),
                },
                {
                  key: 'startDate',
                  header: 'Start',
                  render: (m: MembershipHistory) =>
                    new Date(m.startDate).toLocaleDateString('de-DE'),
                },
                {
                  key: 'endDate',
                  header: 'End',
                  render: (m: MembershipHistory) =>
                    new Date(m.endDate).toLocaleDateString('de-DE'),
                },
                {
                  key: 'price',
                  header: 'Price',
                  render: (m: MembershipHistory) => formatCurrency(m.price),
                },
                {
                  key: 'status',
                  header: 'Status',
                  render: (m: MembershipHistory) => <StatusBadge status={m.status} />,
                },
              ]}
              data={memberships}
              keyField="id"
              emptyMessage="No membership history"
            />
          </AdminCard>

          {/* Payments */}
          <AdminCard>
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-black tracking-tighter uppercase">
                <CreditCard className="inline mr-2" size={20} />
                Recent Payments
              </h3>
              <Link
                to={`/admin/payments?memberId=${member.id}`}
                className="text-[10px] font-bold tracking-[0.2em] uppercase text-accent hover:text-white transition-colors"
              >
                View All
              </Link>
            </div>
            <AdminTable
              columns={[
                {
                  key: 'paymentDate',
                  header: 'Date',
                  render: (p: Payment) =>
                    new Date(p.paymentDate).toLocaleDateString('de-DE'),
                },
                {
                  key: 'amount',
                  header: 'Amount',
                  render: (p: Payment) => (
                    <span className="font-bold text-accent">{formatCurrency(p.amount)}</span>
                  ),
                },
                {
                  key: 'paymentMethod',
                  header: 'Method',
                  render: (p: Payment) => p.paymentMethod,
                },
                {
                  key: 'status',
                  header: 'Status',
                  render: (p: Payment) => <StatusBadge status={p.status} />,
                },
              ]}
              data={payments}
              keyField="id"
              emptyMessage="No payments found"
            />
          </AdminCard>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Current Membership */}
          <AdminCard className={activeMembership ? 'border-accent/50' : ''}>
            <h3 className="text-lg font-black tracking-tighter uppercase mb-4">
              Current Membership
            </h3>
            {activeMembership ? (
              <div className="space-y-4">
                <div className="p-4 bg-accent/10 border border-accent/30">
                  <p className="text-2xl font-black text-accent">
                    {activeMembership.plan?.name}
                  </p>
                  <p className="text-sm text-secondary mt-1">
                    {formatCurrency(activeMembership.price)}/month
                  </p>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-secondary">Started</span>
                    <span>{new Date(activeMembership.startDate).toLocaleDateString('de-DE')}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-secondary">Expires</span>
                    <span className="font-bold">
                      {new Date(activeMembership.endDate).toLocaleDateString('de-DE')}
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-8">
                <p className="text-secondary mb-4">No active membership</p>
                <AdminButton
                  size="sm"
                  onClick={() => setIsAddMembershipOpen(true)}
                >
                  Add Membership
                </AdminButton>
              </div>
            )}
          </AdminCard>

          {/* Member Since */}
          <AdminCard>
            <h3 className="text-lg font-black tracking-tighter uppercase mb-4">
              Member Since
            </h3>
            <p className="text-3xl font-black">
              {new Date(member.joinDate).toLocaleDateString('de-DE', {
                month: 'short',
                year: 'numeric',
              })}
            </p>
            <p className="text-secondary text-sm mt-2">
              {Math.floor(
                (Date.now() - new Date(member.joinDate).getTime()) / (1000 * 60 * 60 * 24 * 30)
              )} months
            </p>
          </AdminCard>

          {/* Notes */}
          {member.notes && (
            <AdminCard>
              <h3 className="text-lg font-black tracking-tighter uppercase mb-4">
                Notes
              </h3>
              <p className="text-secondary text-sm">{member.notes}</p>
            </AdminCard>
          )}
        </div>
      </div>

      {/* Add Membership Modal */}
      <AdminModal
        isOpen={isAddMembershipOpen}
        onClose={() => setIsAddMembershipOpen(false)}
        title="Add Membership"
      >
        <form onSubmit={handleAddMembership} className="space-y-6">
          {formError && (
            <AdminAlert type="error" message={formError} onClose={() => setFormError('')} />
          )}

          <AdminSelect
            label="Membership Plan"
            name="planId"
            value={membershipForm.planId}
            onChange={(e) =>
              setMembershipForm((prev) => ({ ...prev, planId: e.target.value }))
            }
            options={[
              { value: '', label: 'Select a plan' },
              ...plans.map((p) => ({
                value: p.id,
                label: `${p.name} - ${formatCurrency(p.price)}/mo`,
              })),
            ]}
            required
          />

          <AdminInput
            label="Start Date"
            type="date"
            name="startDate"
            value={membershipForm.startDate}
            onChange={(e) =>
              setMembershipForm((prev) => ({ ...prev, startDate: e.target.value }))
            }
            required
          />

          <div className="flex justify-end space-x-4 pt-4 border-t border-subtle">
            <AdminButton
              type="button"
              variant="secondary"
              onClick={() => setIsAddMembershipOpen(false)}
            >
              Cancel
            </AdminButton>
            <AdminButton type="submit" isLoading={isSubmitting}>
              Add Membership
            </AdminButton>
          </div>
        </form>
      </AdminModal>

      {/* Edit Modal */}
      <AdminModal
        isOpen={isEditOpen}
        onClose={() => setIsEditOpen(false)}
        title="Edit Member"
        size="lg"
      >
        <form onSubmit={handleUpdateMember} className="space-y-6">
          {formError && (
            <AdminAlert type="error" message={formError} onClose={() => setFormError('')} />
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <AdminInput
              label="First Name"
              name="firstName"
              value={editForm.firstName || ''}
              onChange={(e) => setEditForm((prev) => ({ ...prev, firstName: e.target.value }))}
              required
            />
            <AdminInput
              label="Last Name"
              name="lastName"
              value={editForm.lastName || ''}
              onChange={(e) => setEditForm((prev) => ({ ...prev, lastName: e.target.value }))}
              required
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <AdminInput
              label="Email"
              type="email"
              name="email"
              value={editForm.email || ''}
              onChange={(e) => setEditForm((prev) => ({ ...prev, email: e.target.value }))}
              required
            />
            <AdminInput
              label="Phone"
              type="tel"
              name="phone"
              value={editForm.phone || ''}
              onChange={(e) => setEditForm((prev) => ({ ...prev, phone: e.target.value }))}
            />
          </div>

          <AdminSelect
            label="Status"
            name="status"
            value={editForm.status || ''}
            onChange={(e) => setEditForm((prev) => ({ ...prev, status: e.target.value as any }))}
            options={[
              { value: 'ACTIVE', label: 'Active' },
              { value: 'INACTIVE', label: 'Inactive' },
              { value: 'SUSPENDED', label: 'Suspended' },
              { value: 'EXPIRED', label: 'Expired' },
            ]}
          />

          <div className="flex justify-end space-x-4 pt-4 border-t border-subtle">
            <AdminButton
              type="button"
              variant="secondary"
              onClick={() => setIsEditOpen(false)}
            >
              Cancel
            </AdminButton>
            <AdminButton type="submit" isLoading={isSubmitting}>
              Save Changes
            </AdminButton>
          </div>
        </form>
      </AdminModal>

      {/* Delete Confirmation Modal */}
      <AdminModal
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        title="Deactivate Member"
        size="sm"
      >
        <div className="space-y-6">
          <p className="text-secondary">
            Are you sure you want to deactivate <strong>{member.firstName} {member.lastName}</strong>?
            This will set their status to inactive.
          </p>
          {formError && (
            <AdminAlert type="error" message={formError} onClose={() => setFormError('')} />
          )}
          <div className="flex justify-end space-x-4 pt-4 border-t border-subtle">
            <AdminButton
              type="button"
              variant="secondary"
              onClick={() => setIsDeleteOpen(false)}
            >
              Cancel
            </AdminButton>
            <AdminButton
              variant="danger"
              onClick={handleDeleteMember}
              isLoading={isSubmitting}
            >
              Deactivate
            </AdminButton>
          </div>
        </div>
      </AdminModal>
    </div>
  );
};

export default MemberDetailPage;
