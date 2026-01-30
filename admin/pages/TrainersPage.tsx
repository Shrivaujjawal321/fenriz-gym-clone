import React, { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Mail, Phone, Calendar, Star, Dumbbell } from 'lucide-react';
import AdminCard from '../components/AdminCard';
import AdminButton from '../components/AdminButton';
import AdminModal from '../components/AdminModal';
import AdminInput from '../components/AdminInput';
import AdminAlert from '../components/AdminAlert';
import AdminBadge, { StatusBadge } from '../components/AdminBadge';
import api from '../services/api';
import type { Trainer } from '../types';

const TrainersPage: React.FC = () => {
  const [trainers, setTrainers] = useState<Trainer[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTrainer, setEditingTrainer] = useState<Trainer | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [viewingTrainer, setViewingTrainer] = useState<Trainer | null>(null);

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    specialties: [''],
    rank: '',
    bio: '',
    hireDate: new Date().toISOString().split('T')[0],
  });

  useEffect(() => {
    loadTrainers();
  }, []);

  const loadTrainers = async () => {
    try {
      setIsLoading(true);
      const data = await api.getTrainers(true);
      setTrainers(data.trainers);
    } catch (err: any) {
      setError(err.message || 'Failed to load trainers');
    } finally {
      setIsLoading(false);
    }
  };

  const openCreateModal = () => {
    setEditingTrainer(null);
    setFormData({
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      specialties: [''],
      rank: '',
      bio: '',
      hireDate: new Date().toISOString().split('T')[0],
    });
    setFormError('');
    setIsModalOpen(true);
  };

  const openEditModal = (t: Trainer) => {
    setEditingTrainer(t);
    setFormData({
      firstName: t.firstName,
      lastName: t.lastName,
      email: t.email,
      phone: t.phone || '',
      specialties: t.specialties.length > 0 ? t.specialties : [''],
      rank: t.rank || '',
      bio: t.bio || '',
      hireDate: t.hireDate.split('T')[0],
    });
    setFormError('');
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setIsSubmitting(true);

    try {
      const data = {
        ...formData,
        specialties: formData.specialties.filter(s => s.trim() !== ''),
      };

      if (data.specialties.length === 0) {
        throw new Error('Please add at least one specialty');
      }

      if (editingTrainer) {
        await api.updateTrainer(editingTrainer.id, data);
      } else {
        await api.createTrainer(data);
      }
      setIsModalOpen(false);
      loadTrainers();
    } catch (err: any) {
      setFormError(err.message || 'Failed to save trainer');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (t: Trainer) => {
    if (!confirm(`Are you sure you want to deactivate ${t.firstName} ${t.lastName}?`)) return;

    try {
      await api.deleteTrainer(t.id);
      loadTrainers();
    } catch (err: any) {
      setError(err.message || 'Failed to deactivate trainer');
    }
  };

  const addSpecialty = () => {
    setFormData(prev => ({
      ...prev,
      specialties: [...prev.specialties, ''],
    }));
  };

  const updateSpecialty = (index: number, value: string) => {
    setFormData(prev => ({
      ...prev,
      specialties: prev.specialties.map((s, i) => (i === index ? value : s)),
    }));
  };

  const removeSpecialty = (index: number) => {
    setFormData(prev => ({
      ...prev,
      specialties: prev.specialties.filter((_, i) => i !== index),
    }));
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-3xl font-black tracking-tighter uppercase">Trainers</h2>
          <p className="text-secondary mt-1">Manage your coaching team</p>
        </div>
        <AdminButton icon={<Plus size={16} />} onClick={openCreateModal}>
          Add Trainer
        </AdminButton>
      </div>

      {error && (
        <AdminAlert type="error" message={error} onClose={() => setError('')} />
      )}

      {/* Trainers Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {trainers.map((trainer) => (
          <AdminCard
            key={trainer.id}
            className={`relative group ${!trainer.isActive ? 'opacity-60' : ''}`}
          >
            {/* Actions */}
            <div className="absolute top-4 right-4 flex space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
              <button
                onClick={() => openEditModal(trainer)}
                className="p-2 bg-black/80 text-white hover:text-accent rounded transition-colors"
              >
                <Edit size={16} />
              </button>
              <button
                onClick={() => handleDelete(trainer)}
                className="p-2 bg-black/80 text-white hover:text-red-400 rounded transition-colors"
              >
                <Trash2 size={16} />
              </button>
            </div>

            {/* Profile */}
            <div className="flex items-start space-x-4">
              <div className="w-20 h-20 bg-zinc-800 rounded overflow-hidden shrink-0">
                {trainer.profileImage ? (
                  <img
                    src={trainer.profileImage}
                    alt={trainer.firstName}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <Dumbbell className="text-accent" size={32} />
                  </div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-xl font-black tracking-tighter uppercase truncate">
                  {trainer.firstName} {trainer.lastName}
                </h3>
                {trainer.rank && (
                  <div className="flex items-center space-x-2 mt-1">
                    <Star size={12} className="text-accent fill-accent" />
                    <span className="text-xs font-bold uppercase tracking-wider text-accent">
                      {trainer.rank}
                    </span>
                  </div>
                )}
                {!trainer.isActive && (
                  <AdminBadge variant="default" className="mt-2">Inactive</AdminBadge>
                )}
              </div>
            </div>

            {/* Specialties */}
            <div className="mt-4 flex flex-wrap gap-2">
              {trainer.specialties.map((specialty, index) => (
                <span
                  key={index}
                  className="px-3 py-1 bg-accent/20 text-accent text-[10px] font-bold uppercase tracking-wider"
                >
                  {specialty}
                </span>
              ))}
            </div>

            {/* Bio */}
            {trainer.bio && (
              <p className="mt-4 text-sm text-secondary line-clamp-2">{trainer.bio}</p>
            )}

            {/* Contact */}
            <div className="mt-4 pt-4 border-t border-subtle space-y-2 text-sm">
              <div className="flex items-center space-x-2 text-secondary">
                <Mail size={14} />
                <span className="truncate">{trainer.email}</span>
              </div>
              {trainer.phone && (
                <div className="flex items-center space-x-2 text-secondary">
                  <Phone size={14} />
                  <span>{trainer.phone}</span>
                </div>
              )}
            </div>

            {/* Hire date */}
            <div className="mt-4 flex items-center space-x-2 text-xs text-secondary">
              <Calendar size={12} />
              <span>Since {new Date(trainer.hireDate).toLocaleDateString('de-DE', { month: 'short', year: 'numeric' })}</span>
            </div>
          </AdminCard>
        ))}

        {/* Add Trainer Card */}
        <AdminCard
          hover
          className="flex flex-col items-center justify-center min-h-[280px] border-dashed cursor-pointer"
          onClick={openCreateModal}
        >
          <div className="w-16 h-16 bg-accent/20 rounded-full flex items-center justify-center mb-4">
            <Plus className="text-accent" size={32} />
          </div>
          <p className="text-secondary font-bold uppercase tracking-wider">Add Trainer</p>
        </AdminCard>
      </div>

      {/* Modal */}
      <AdminModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingTrainer ? 'Edit Trainer' : 'Add Trainer'}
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
              label="Rank / Title"
              name="rank"
              value={formData.rank}
              onChange={(e) => setFormData(prev => ({ ...prev, rank: e.target.value }))}
              placeholder="e.g., Black Belt, World Champion"
            />
            <AdminInput
              label="Hire Date"
              type="date"
              name="hireDate"
              value={formData.hireDate}
              onChange={(e) => setFormData(prev => ({ ...prev, hireDate: e.target.value }))}
              required
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-[10px] font-bold tracking-[0.2em] uppercase text-secondary">
                Specialties
              </label>
              <AdminButton type="button" size="sm" variant="ghost" onClick={addSpecialty}>
                <Plus size={14} className="mr-1" /> Add
              </AdminButton>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {formData.specialties.map((specialty, index) => (
                <div key={index} className="flex space-x-2">
                  <AdminInput
                    value={specialty}
                    onChange={(e) => updateSpecialty(index, e.target.value)}
                    placeholder="e.g., MMA, BJJ, Muay Thai"
                  />
                  {formData.specialties.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeSpecialty(index)}
                      className="px-3 text-secondary hover:text-red-400"
                    >
                      <Trash2 size={16} />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-bold tracking-[0.2em] uppercase text-secondary mb-2">
              Bio
            </label>
            <textarea
              name="bio"
              value={formData.bio}
              onChange={(e) => setFormData(prev => ({ ...prev, bio: e.target.value }))}
              rows={4}
              className="w-full bg-black border border-subtle px-4 py-3 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-accent transition-colors"
              placeholder="Brief biography and accomplishments..."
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
              {editingTrainer ? 'Save Changes' : 'Add Trainer'}
            </AdminButton>
          </div>
        </form>
      </AdminModal>
    </div>
  );
};

export default TrainersPage;
