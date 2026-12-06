'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import Navbar from '@/components/Navbar';
import LoadingSpinner from '@/components/LoadingSpinner';
import { Plus, Trash2 } from 'lucide-react';
import api from '@/lib/api';

interface Coupon {
  id: number;
  code: string;
  type: 'PERCENTAGE' | 'FIXED_AMOUNT';
  value: number;
  expiresAt?: string;
  maxUsages?: number;
  currentUsages: number;
  active: boolean;
  valid: boolean;
}

export default function AdminCouponsPage() {
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    code: '', type: 'PERCENTAGE', value: '', expiresAt: '', maxUsages: '',
  });

  const { data: coupons, isLoading } = useQuery({
    queryKey: ['coupons'],
    queryFn: async () => {
      const { data } = await api.get<{ data: Coupon[] }>('/api/coupons');
      return data.data;
    },
  });

  const createMutation = useMutation({
    mutationFn: (payload: any) => api.post('/api/coupons', payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['coupons'] });
      setShowForm(false);
      setForm({ code: '', type: 'PERCENTAGE', value: '', expiresAt: '', maxUsages: '' });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => api.delete(`/api/coupons/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['coupons'] }),
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createMutation.mutate({
      code: form.code.toUpperCase(),
      type: form.type,
      value: parseFloat(form.value),
      expiresAt: form.expiresAt || undefined,
      maxUsages: form.maxUsages ? parseInt(form.maxUsages) : undefined,
    });
  };

  return (
    <>
      <Navbar />
      <div className="max-w-5xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Coupons</h1>
          <button onClick={() => setShowForm(!showForm)} className="btn-primary flex items-center gap-2">
            <Plus size={18} /> {showForm ? 'Cancel' : 'New Coupon'}
          </button>
        </div>

        {showForm && (
          <form onSubmit={handleSubmit} className="card mb-6 space-y-4">
            <h2 className="font-semibold">Create Coupon</h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Code *</label>
                <input value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
                  className="input" placeholder="SUMMER25" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Type *</label>
                <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}
                  className="input">
                  <option value="PERCENTAGE">Percentage (%)</option>
                  <option value="FIXED_AMOUNT">Fixed Amount (€)</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Value * {form.type === 'PERCENTAGE' ? '(%)' : '(€)'}
                </label>
                <input value={form.value} onChange={(e) => setForm({ ...form, value: e.target.value })}
                  className="input" type="number" step="0.01" min="0.01" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Max Usages</label>
                <input value={form.maxUsages} onChange={(e) => setForm({ ...form, maxUsages: e.target.value })}
                  className="input" type="number" min="1" placeholder="Unlimited" />
              </div>
              <div className="col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Expires At</label>
                <input value={form.expiresAt} onChange={(e) => setForm({ ...form, expiresAt: e.target.value })}
                  className="input" type="datetime-local" />
              </div>
            </div>
            <button type="submit" disabled={createMutation.isPending} className="btn-primary">
              {createMutation.isPending ? 'Creating...' : 'Create Coupon'}
            </button>
          </form>
        )}

        {isLoading ? (
          <LoadingSpinner />
        ) : (
          <div className="card overflow-hidden p-0">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  {['Code', 'Type', 'Value', 'Used', 'Expires', 'Status', 'Actions'].map((h) => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {coupons?.map((coupon) => (
                  <tr key={coupon.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-mono font-bold text-blue-600">{coupon.code}</td>
                    <td className="px-4 py-3">
                      <span className={`badge ${coupon.type === 'PERCENTAGE' ? 'bg-purple-100 text-purple-700' : 'bg-green-100 text-green-700'}`}>
                        {coupon.type === 'PERCENTAGE' ? '%' : '€'}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-medium">
                      {coupon.type === 'PERCENTAGE' ? `${coupon.value}%` : `€${coupon.value}`}
                    </td>
                    <td className="px-4 py-3 text-gray-500">
                      {coupon.currentUsages}{coupon.maxUsages ? `/${coupon.maxUsages}` : ''}
                    </td>
                    <td className="px-4 py-3 text-gray-500">
                      {coupon.expiresAt ? new Date(coupon.expiresAt).toLocaleDateString() : '—'}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`badge ${coupon.valid ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                        {coupon.valid ? 'Valid' : 'Expired'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <button onClick={() => {
                        if (confirm(`Deactivate coupon "${coupon.code}"?`)) deleteMutation.mutate(coupon.id);
                      }} className="text-red-500 hover:text-red-700">
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
