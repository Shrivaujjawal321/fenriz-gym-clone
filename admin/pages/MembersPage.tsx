import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Plus, Filter, Download, UserPlus } from 'lucide-react';
import AdminCard from '../components/AdminCard';
import AdminTable, { Pagination } from '../components/AdminTable';
import AdminButton from '../components/AdminButton';
import AdminInput from '../components/AdminInput';
import AdminSelect from '../components/AdminSelect';
import AdminModal from '../components/AdminModal';
import AdminAlert from '../components/AdminAlert';
import { StatusBadge } from '../components/AdminBadge';
import api from '../services/api';
import type { Member } from '../types';

const MembersPage: React.FC = () => {
  const navigate = useNavigate();
  const [members, setMembers] = useState<Member[]>([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
  });
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    dateOfBirth: '',
    gender: '',
    address: '',
    city: '',
    postalCode: '',
    emergencyContact: '',
    emergencyPhone: '',
    notes: '',
  });
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const loadMembers = useCallback(async () => {
    try {
      setIsLoading(true);
      const params: Record<string, string> = {
        page: String(pagination.page),
        limit: String(pagination.limit),
      };
      if (search) params.search = search;
      if (statusFilter !== 'ALL') params.status = statusFilter;

      const data = await api.getMembers(params);
      setMembers(data.members);
      setPagination(data.pagination);
    } catch (err: any) {
      setError(err.message || 'Failed to load members');
    } finally {
      setIsLoading(false);
    }
  }, [pagination.page, pagination.limit, search, statusFilter]);

  useEffect(() => {
    loadMembers();
  }, [loadMembers]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPagination(prev => ({ ...prev, page: 1 }));
    loadMembers();
  };

  const handlePageChange = (newPage: number) => {
    setPagination(prev => ({ ...prev, page: newPage }));
  };

  const handleRowClick = (member: Member) => {
    navigate(`/admin/members/${member.id}`);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setIsSubmitting(true);

    try {
      await api.createMember({
        ...formData,
        gender: formData.gender || undefined,
        dateOfBirth: formData.dateOfBirth || undefined,
      });
      setIsModalOpen(false);
      setFormData({
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        dateOfBirth: '',
        gender: '',
        address: '',
        city: '',
        postalCode: '',
        emergencyContact: '',
        emergencyPhone: '',
        notes: '',
      });
      loadMembers();
    } catch (err: any) {
      setFormError(err.message || 'Failed to create member');
    } finally {
      setIsSubmitting(false);
    }
  };

  const columns = [
    {
      key: 'memberNumber',
      header: 'Member #',
      render: (member: Member) => (
        <span className="font-mono text-accent">{member.memberNumber}</span>
      ),
    },
    {
      key: 'name',
      header: 'Name',
      render: (member: Member) => (
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-accent/20 rounded-full flex items-center justify-center">
            <span className="text-accent font-bold text-xs">
              {member.firstName[0]}{member.lastName[0]}
            </span>
          </div>
          <div>
            <p className="font-bold">{member.firstName} {member.lastName}</p>
            <p className="text-xs text-secondary">{member.email}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'currentPlan',
      header: 'Plan',
      render: (member: Member) => member.currentPlan || <span className="text-secondary">-</span>,
    },
    {
      key: 'membershipEnds',
      header: 'Expires',
      render: (member: Member) =>
        member.membershipEnds
          ? new Date(member.membershipEnds).toLocaleDateString('de-DE')
          : <span className="text-secondary">-</span>,
    },
    {
      key: 'joinDate',
      header: 'Joined',
      render: (member: Member) => new Date(member.joinDate).toLocaleDateString('de-DE'),
    },
    {
      key: 'status',
      header: 'Status',
      render: (member: Member) => <StatusBadge status={member.status} />,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-3xl font-black tracking-tighter uppercase">Members</h2>
          <p className="text-secondary mt-1">Manage your gym members</p>
        </div>
        <AdminButton icon={<UserPlus size={16} />} onClick={() => setIsModalOpen(true)}>
          Add Member
        </AdminButton>
      </div>

      {error && (
        <AdminAlert type="error" message={error} onClose={() => setError('')} />
      )}

      {/* Filters */}
      <AdminCard>
        <form onSubmit={handleSearch} className="flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <AdminInput
              placeholder="Search by name, email, or member number..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              icon={<Search size={18} />}
            />
          </div>
          <div className="w-full md:w-48">
            <AdminSelect
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPagination(prev => ({ ...prev, page: 1 }));
              }}
              options={[
                { value: 'ALL', label: 'All Status' },
                { value: 'ACTIVE', label: 'Active' },
                { value: 'INACTIVE', label: 'Inactive' },
                { value: 'EXPIRED', label: 'Expired' },
                { value: 'SUSPENDED', label: 'Suspended' },
              ]}
            />
          </div>
          <AdminButton type="submit" variant="secondary" icon={<Filter size={16} />}>
            Filter
          </AdminButton>
        </form>
      </AdminCard>

      {/* Table */}
      <AdminTable
        columns={columns}
        data={members}
        keyField="id"
        onRowClick={handleRowClick}
        isLoading={isLoading}
        emptyMessage="No members found"
      />

      {/* Pagination */}
      {!isLoading && members.length > 0 && (
        <Pagination
          page={pagination.page}
          totalPages={pagination.totalPages}
          total={pagination.total}
          limit={pagination.limit}
          onPageChange={handlePageChange}
        />
      )}

      {/* Add Member Modal */}
      <AdminModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Add New Member"
        size="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-6">
          {formError && (
            <AdminAlert type="error" message={formError} onClose={() => setFormError('')} />
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <AdminInput
              label="First Name"
              name="firstName"
              value={formData.firstName}
              onChange={handleInputChange}
              required
            />
            <AdminInput
              label="Last Name"
              name="lastName"
              value={formData.lastName}
              onChange={handleInputChange}
              required
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <AdminInput
              label="Email"
              type="email"
              name="email"
              value={formData.email}
              onChange={handleInputChange}
              required
            />
            <AdminInput
              label="Phone"
              type="tel"
              name="phone"
              value={formData.phone}
              onChange={handleInputChange}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <AdminInput
              label="Date of Birth"
              type="date"
              name="dateOfBirth"
              value={formData.dateOfBirth}
              onChange={handleInputChange}
            />
            <AdminSelect
              label="Gender"
              name="gender"
              value={formData.gender}
              onChange={handleInputChange}
              options={[
                { value: '', label: 'Select gender' },
                { value: 'MALE', label: 'Male' },
                { value: 'FEMALE', label: 'Female' },
                { value: 'OTHER', label: 'Other' },
              ]}
            />
          </div>

          <AdminInput
            label="Address"
            name="address"
            value={formData.address}
            onChange={handleInputChange}
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <AdminInput
              label="City"
              name="city"
              value={formData.city}
              onChange={handleInputChange}
            />
            <AdminInput
              label="Postal Code"
              name="postalCode"
              value={formData.postalCode}
              onChange={handleInputChange}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <AdminInput
              label="Emergency Contact"
              name="emergencyContact"
              value={formData.emergencyContact}
              onChange={handleInputChange}
            />
            <AdminInput
              label="Emergency Phone"
              type="tel"
              name="emergencyPhone"
              value={formData.emergencyPhone}
              onChange={handleInputChange}
            />
          </div>

          <div>
            <label className="block text-[10px] font-bold tracking-[0.2em] uppercase text-secondary mb-2">
              Notes
            </label>
            <textarea
              name="notes"
              value={formData.notes}
              onChange={handleInputChange}
              rows={3}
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
              Create Member
            </AdminButton>
          </div>
        </form>
      </AdminModal>
    </div>
  );
};

export default MembersPage;
