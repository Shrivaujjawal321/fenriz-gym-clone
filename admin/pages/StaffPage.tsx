import React, { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Mail, Phone, Calendar, Building } from 'lucide-react';
import AdminCard from '../components/AdminCard';
import AdminButton from '../components/AdminButton';
import AdminTable from '../components/AdminTable';
import AdminModal from '../components/AdminModal';
import AdminInput from '../components/AdminInput';
import AdminAlert from '../components/AdminAlert';
import { StatusBadge } from '../components/AdminBadge';
import api from '../services/api';
import type { Staff } from '../types';

const StaffPage: React.FC = () => {
  const [staff, setStaff] = useState<Staff[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingStaff, setEditingStaff] = useState<Staff | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    position: '',
    department: '',
    hireDate: new Date().toISOString().split('T')[0],
  });

  useEffect(() => {
    loadStaff();
  }, []);

  const loadStaff = async () => {
    try {
      setIsLoading(true);
      const data = await api.getStaff(true);
      setStaff(data.staff);
    } catch (err: any) {
      setError(err.message || 'Failed to load staff');
    } finally {
      setIsLoading(false);
    }
  };

  const openCreateModal = () => {
    setEditingStaff(null);
    setFormData({
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      position: '',
      department: '',
      hireDate: new Date().toISOString().split('T')[0],
    });
    setFormError('');
    setIsModalOpen(true);
  };

  const openEditModal = (s: Staff) => {
    setEditingStaff(s);
    setFormData({
      firstName: s.firstName,
      lastName: s.lastName,
      email: s.email,
      phone: s.phone || '',
      position: s.position,
      department: s.department || '',
      hireDate: s.hireDate.split('T')[0],
    });
    setFormError('');
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setIsSubmitting(true);

    try {
      if (editingStaff) {
        await api.updateStaff(editingStaff.id, formData);
      } else {
        await api.createStaff(formData);
      }
      setIsModalOpen(false);
      loadStaff();
    } catch (err: any) {
      setFormError(err.message || 'Failed to save staff member');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (s: Staff) => {
    if (!confirm(`Are you sure you want to deactivate ${s.firstName} ${s.lastName}?`)) return;

    try {
      await api.deleteStaff(s.id);
      loadStaff();
    } catch (err: any) {
      setError(err.message || 'Failed to deactivate staff');
    }
  };

  const columns = [
    {
      key: 'name',
      header: 'Name',
      render: (s: Staff) => (
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-accent/20 rounded-full flex items-center justify-center">
            <span className="text-accent font-bold text-sm">
              {s.firstName[0]}{s.lastName[0]}
            </span>
          </div>
          <div>
            <p className="font-bold">{s.firstName} {s.lastName}</p>
            <p className="text-xs text-secondary">{s.email}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'position',
      header: 'Position',
      render: (s: Staff) => (
        <div>
          <p className="font-bold">{s.position}</p>
          <p className="text-xs text-secondary">{s.department || '-'}</p>
        </div>
      ),
    },
    {
      key: 'phone',
      header: 'Phone',
      render: (s: Staff) => s.phone || <span className="text-secondary">-</span>,
    },
    {
      key: 'hireDate',
      header: 'Hire Date',
      render: (s: Staff) => new Date(s.hireDate).toLocaleDateString('de-DE'),
    },
    {
      key: 'status',
      header: 'Status',
      render: (s: Staff) => (
        <StatusBadge status={s.isActive ? 'ACTIVE' : 'INACTIVE'} />
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (s: Staff) => (
        <div className="flex space-x-2">
          <button
            onClick={() => openEditModal(s)}
            className="p-2 text-secondary hover:text-white transition-colors"
          >
            <Edit size={16} />
          </button>
          <button
            onClick={() => handleDelete(s)}
            className="p-2 text-secondary hover:text-red-400 transition-colors"
          >
            <Trash2 size={16} />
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
          <h2 className="text-3xl font-black tracking-tighter uppercase">Staff</h2>
          <p className="text-secondary mt-1">Manage gym staff members</p>
        </div>
        <AdminButton icon={<Plus size={16} />} onClick={openCreateModal}>
          Add Staff
        </AdminButton>
      </div>

      {error && (
        <AdminAlert type="error" message={error} onClose={() => setError('')} />
      )}

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <AdminCard>
          <p className="text-[10px] font-bold tracking-[0.2em] uppercase text-secondary mb-2">
            Total Staff
          </p>
          <p className="text-4xl font-black">{staff.length}</p>
        </AdminCard>
        <AdminCard>
          <p className="text-[10px] font-bold tracking-[0.2em] uppercase text-secondary mb-2">
            Active
          </p>
          <p className="text-4xl font-black text-accent">
            {staff.filter(s => s.isActive).length}
          </p>
        </AdminCard>
        <AdminCard>
          <p className="text-[10px] font-bold tracking-[0.2em] uppercase text-secondary mb-2">
            Inactive
          </p>
          <p className="text-4xl font-black text-secondary">
            {staff.filter(s => !s.isActive).length}
          </p>
        </AdminCard>
      </div>

      {/* Table */}
      <AdminTable
        columns={columns}
        data={staff}
        keyField="id"
        isLoading={isLoading}
        emptyMessage="No staff members found"
      />

      {/* Modal */}
      <AdminModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingStaff ? 'Edit Staff Member' : 'Add Staff Member'}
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
              onChange={(e) => setFormData(prev => ({ ...prev, firstName: e.target.value }))}
              required
            />
            <AdminInput
              label="Last Name"
              name="lastName"
              value={formData.lastName}
              onChange={(e) => setFormData(prev => ({ ...prev, lastName: e.target.value }))}
              required
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <AdminInput
              label="Email"
              type="email"
              name="email"
              value={formData.email}
              onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
              icon={<Mail size={18} />}
              required
            />
            <AdminInput
              label="Phone"
              type="tel"
              name="phone"
              value={formData.phone}
              onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
              icon={<Phone size={18} />}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <AdminInput
              label="Position"
              name="position"
              value={formData.position}
              onChange={(e) => setFormData(prev => ({ ...prev, position: e.target.value }))}
              placeholder="e.g., Receptionist, Manager"
              required
            />
            <AdminInput
              label="Department"
              name="department"
              value={formData.department}
              onChange={(e) => setFormData(prev => ({ ...prev, department: e.target.value }))}
              icon={<Building size={18} />}
              placeholder="e.g., Front Desk, Management"
            />
          </div>

          <AdminInput
            label="Hire Date"
            type="date"
            name="hireDate"
            value={formData.hireDate}
            onChange={(e) => setFormData(prev => ({ ...prev, hireDate: e.target.value }))}
            icon={<Calendar size={18} />}
            required
          />

          <div className="flex justify-end space-x-4 pt-4 border-t border-subtle">
            <AdminButton
              type="button"
              variant="secondary"
              onClick={() => setIsModalOpen(false)}
            >
              Cancel
            </AdminButton>
            <AdminButton type="submit" isLoading={isSubmitting}>
              {editingStaff ? 'Save Changes' : 'Add Staff'}
            </AdminButton>
          </div>
        </form>
      </AdminModal>
    </div>
  );
};

export default StaffPage;
