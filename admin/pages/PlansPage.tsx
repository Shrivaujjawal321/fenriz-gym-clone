import React, { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Star, Check, Package } from 'lucide-react';
import AdminCard from '../components/AdminCard';
import AdminButton from '../components/AdminButton';
import AdminModal from '../components/AdminModal';
import AdminInput from '../components/AdminInput';
import AdminAlert from '../components/AdminAlert';
import AdminBadge, { StatusBadge } from '../components/AdminBadge';
import api from '../services/api';
import type { MembershipPlan } from '../types';

const PlansPage: React.FC = () => {
  const [plans, setPlans] = useState<MembershipPlan[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPlan, setEditingPlan] = useState<MembershipPlan | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    durationMonths: 12,
    price: 0,
    coursesPerMonth: null as number | null,
    features: [''],
    isBestSeller: false,
  });

  useEffect(() => {
    loadPlans();
  }, []);

  const loadPlans = async () => {
    try {
      setIsLoading(true);
      const data = await api.getPlans(true);
      setPlans(data.plans);
    } catch (err: any) {
      setError(err.message || 'Failed to load plans');
    } finally {
      setIsLoading(false);
    }
  };

  const openCreateModal = () => {
    setEditingPlan(null);
    setFormData({
      name: '',
      description: '',
      durationMonths: 12,
      price: 0,
      coursesPerMonth: null,
      features: [''],
      isBestSeller: false,
    });
    setFormError('');
    setIsModalOpen(true);
  };

  const openEditModal = (plan: MembershipPlan) => {
    setEditingPlan(plan);
    setFormData({
      name: plan.name,
      description: plan.description || '',
      durationMonths: plan.durationMonths,
      price: parseFloat(plan.price),
      coursesPerMonth: plan.coursesPerMonth,
      features: plan.features.length > 0 ? plan.features : [''],
      isBestSeller: plan.isBestSeller,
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
        features: formData.features.filter(f => f.trim() !== ''),
      };

      if (editingPlan) {
        await api.updatePlan(editingPlan.id, data);
      } else {
        await api.createPlan(data);
      }

      setIsModalOpen(false);
      loadPlans();
    } catch (err: any) {
      setFormError(err.message || 'Failed to save plan');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (plan: MembershipPlan) => {
    if (!confirm(`Are you sure you want to delete "${plan.name}"?`)) return;

    try {
      await api.deletePlan(plan.id);
      loadPlans();
    } catch (err: any) {
      setError(err.message || 'Failed to delete plan');
    }
  };

  const addFeature = () => {
    setFormData(prev => ({
      ...prev,
      features: [...prev.features, ''],
    }));
  };

  const updateFeature = (index: number, value: string) => {
    setFormData(prev => ({
      ...prev,
      features: prev.features.map((f, i) => (i === index ? value : f)),
    }));
  };

  const removeFeature = (index: number) => {
    setFormData(prev => ({
      ...prev,
      features: prev.features.filter((_, i) => i !== index),
    }));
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

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-3xl font-black tracking-tighter uppercase">Membership Plans</h2>
          <p className="text-secondary mt-1">Manage your pricing and membership options</p>
        </div>
        <AdminButton icon={<Plus size={16} />} onClick={openCreateModal}>
          Add Plan
        </AdminButton>
      </div>

      {error && (
        <AdminAlert type="error" message={error} onClose={() => setError('')} />
      )}

      {/* Plans Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {plans.map((plan) => (
          <AdminCard
            key={plan.id}
            className={`relative ${plan.isBestSeller ? 'border-accent' : ''} ${!plan.isActive ? 'opacity-60' : ''}`}
          >
            {plan.isBestSeller && (
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-accent text-black text-[9px] font-bold px-3 py-1 uppercase tracking-widest flex items-center space-x-1">
                <Star size={10} className="fill-current" />
                <span>Most Popular</span>
              </div>
            )}

            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="text-xl font-black tracking-tighter uppercase">
                  {plan.name}
                </h3>
                {!plan.isActive && (
                  <AdminBadge variant="default" className="mt-2">Inactive</AdminBadge>
                )}
              </div>
              <div className="flex space-x-2">
                <button
                  onClick={() => openEditModal(plan)}
                  className="p-2 text-secondary hover:text-white transition-colors"
                >
                  <Edit size={16} />
                </button>
                <button
                  onClick={() => handleDelete(plan)}
                  className="p-2 text-secondary hover:text-red-400 transition-colors"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>

            <div className="mb-6">
              <div className="flex items-baseline">
                <span className="text-4xl font-black text-accent">
                  {formatCurrency(plan.price)}
                </span>
                <span className="text-secondary text-sm ml-2">/month</span>
              </div>
              <p className="text-xs text-secondary mt-1">
                {plan.durationMonths} month{plan.durationMonths > 1 ? 's' : ''} commitment
              </p>
            </div>

            <div className="mb-6">
              <p className="text-[10px] font-bold tracking-[0.2em] uppercase text-secondary mb-2">
                Courses
              </p>
              <p className="font-bold">
                {plan.coursesPerMonth === null
                  ? 'Unlimited'
                  : `${plan.coursesPerMonth} per month`}
              </p>
            </div>

            {plan.description && (
              <p className="text-sm text-secondary mb-6">{plan.description}</p>
            )}

            <div className="space-y-3">
              {plan.features.map((feature, index) => (
                <div key={index} className="flex items-start space-x-3">
                  <Check className="text-accent shrink-0 mt-0.5" size={14} />
                  <span className="text-sm text-secondary">{feature}</span>
                </div>
              ))}
            </div>
          </AdminCard>
        ))}

        {/* Add Plan Card */}
        <AdminCard
          hover
          className="flex flex-col items-center justify-center min-h-[300px] border-dashed cursor-pointer"
          onClick={openCreateModal}
        >
          <div className="w-16 h-16 bg-accent/20 rounded-full flex items-center justify-center mb-4">
            <Plus className="text-accent" size={32} />
          </div>
          <p className="text-secondary font-bold uppercase tracking-wider">Add New Plan</p>
        </AdminCard>
      </div>

      {/* Create/Edit Modal */}
      <AdminModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingPlan ? 'Edit Plan' : 'Create Plan'}
        size="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-6">
          {formError && (
            <AdminAlert type="error" message={formError} onClose={() => setFormError('')} />
          )}

          <AdminInput
            label="Plan Name"
            name="name"
            value={formData.name}
            onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
            placeholder="e.g., FENRIZ PRO"
            required
          />

          <div>
            <label className="block text-[10px] font-bold tracking-[0.2em] uppercase text-secondary mb-2">
              Description
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              rows={2}
              className="w-full bg-black border border-subtle px-4 py-3 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-accent transition-colors"
              placeholder="Brief description of this plan..."
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <AdminInput
              label="Monthly Price (EUR)"
              type="number"
              name="price"
              value={formData.price}
              onChange={(e) => setFormData(prev => ({ ...prev, price: parseFloat(e.target.value) || 0 }))}
              min={0}
              step={0.01}
              required
            />

            <AdminInput
              label="Duration (Months)"
              type="number"
              name="durationMonths"
              value={formData.durationMonths}
              onChange={(e) => setFormData(prev => ({ ...prev, durationMonths: parseInt(e.target.value) || 1 }))}
              min={1}
              required
            />

            <AdminInput
              label="Courses/Month (empty = unlimited)"
              type="number"
              name="coursesPerMonth"
              value={formData.coursesPerMonth ?? ''}
              onChange={(e) => setFormData(prev => ({
                ...prev,
                coursesPerMonth: e.target.value ? parseInt(e.target.value) : null,
              }))}
              min={1}
              placeholder="Unlimited"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-[10px] font-bold tracking-[0.2em] uppercase text-secondary">
                Features
              </label>
              <AdminButton type="button" size="sm" variant="ghost" onClick={addFeature}>
                <Plus size={14} className="mr-1" /> Add
              </AdminButton>
            </div>
            <div className="space-y-2">
              {formData.features.map((feature, index) => (
                <div key={index} className="flex space-x-2">
                  <AdminInput
                    value={feature}
                    onChange={(e) => updateFeature(index, e.target.value)}
                    placeholder={`Feature ${index + 1}`}
                  />
                  {formData.features.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeFeature(index)}
                      className="px-3 text-secondary hover:text-red-400"
                    >
                      <Trash2 size={16} />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <input
              type="checkbox"
              id="isBestSeller"
              checked={formData.isBestSeller}
              onChange={(e) => setFormData(prev => ({ ...prev, isBestSeller: e.target.checked }))}
              className="w-5 h-5 accent-accent bg-black border-subtle"
            />
            <label htmlFor="isBestSeller" className="text-sm">
              Mark as <span className="text-accent font-bold">Most Popular</span>
            </label>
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
              {editingPlan ? 'Save Changes' : 'Create Plan'}
            </AdminButton>
          </div>
        </form>
      </AdminModal>
    </div>
  );
};

export default PlansPage;
