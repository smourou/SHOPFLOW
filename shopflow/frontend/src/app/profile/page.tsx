'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import Navbar from '@/components/Navbar';
import LoadingSpinner from '@/components/LoadingSpinner';
import { Plus, Trash2, MapPin, User } from 'lucide-react';
import api from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import { useRouter } from 'next/navigation';

export default function ProfilePage() {
  const { user, hydrated } = useAuthStore();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [addrError, setAddrError] = useState('');
  const [addrForm, setAddrForm] = useState({
    street: '', city: '', postalCode: '', country: 'France', principal: false,
  });

  const { data: profile, isLoading, error } = useQuery({
    queryKey: ['profile'],
    queryFn: async () => {
      const { data } = await api.get('/api/users/me');
      return data.data;
    },
    enabled: hydrated && !!user,
    retry: 1,
  });

  const addAddress = useMutation({
    mutationFn: (payload: any) => api.post('/api/users/me/addresses', payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['profile'] });
      setShowAddressForm(false);
      setAddrError('');
      setAddrForm({ street: '', city: '', postalCode: '', country: 'France', principal: false });
    },
    onError: (err: any) => {
      setAddrError(err.response?.data?.message || 'Failed to save address');
    },
  });

  const deleteAddress = useMutation({
    mutationFn: (id: number) => api.delete(`/api/users/me/addresses/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['profile'] }),
  });

  if (!hydrated || isLoading) return <><Navbar /><LoadingSpinner /></>;

  if (!user) {
    router.push('/login');
    return null;
  }

  if (error) {
    return (
      <>
        <Navbar />
        <div className="max-w-3xl mx-auto px-4 py-8">
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
            Failed to load profile. Please try refreshing the page.
          </div>
        </div>
      </>
    );
  }

  const roleColor =
    profile?.role === 'ADMIN' ? 'bg-purple-100 text-purple-700' :
    profile?.role === 'SELLER' ? 'bg-blue-100 text-blue-700' :
    'bg-gray-100 text-gray-700';

  return (
    <>
      <Navbar />
      <div className="max-w-3xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">My Profile</h1>

        <div className="card mb-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center">
              <User size={28} className="text-blue-600" />
            </div>
            <div>
              <h2 className="text-xl font-semibold">{profile?.firstName} {profile?.lastName}</h2>
              <p className="text-gray-500">{profile?.email}</p>
              <span className={`badge mt-1 ${roleColor}`}>{profile?.role}</span>
            </div>
          </div>
          {profile?.sellerProfile && (
            <div className="mt-4 pt-4 border-t border-gray-100">
              <h3 className="font-medium text-gray-700 mb-1">Shop: {profile.sellerProfile.shopName}</h3>
              {profile.sellerProfile.description && (
                <p className="text-sm text-gray-500">{profile.sellerProfile.description}</p>
              )}
            </div>
          )}
        </div>

        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold flex items-center gap-2">
              <MapPin size={18} /> Delivery Addresses
            </h2>
            <button
              onClick={() => { setShowAddressForm(!showAddressForm); setAddrError(''); }}
              className="btn-secondary text-sm flex items-center gap-1"
            >
              <Plus size={14} /> {showAddressForm ? 'Cancel' : 'Add Address'}
            </button>
          </div>

          {showAddressForm && (
            <form
              onSubmit={(e) => { e.preventDefault(); addAddress.mutate(addrForm); }}
              className="bg-gray-50 rounded-xl p-4 mb-4 space-y-3"
            >
              {addrError && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-3 py-2 rounded-lg text-sm">
                  {addrError}
                </div>
              )}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Street *</label>
                <input
                  value={addrForm.street}
                  onChange={(e) => setAddrForm({ ...addrForm, street: e.target.value })}
                  className="input" required
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">City *</label>
                  <input
                    value={addrForm.city}
                    onChange={(e) => setAddrForm({ ...addrForm, city: e.target.value })}
                    className="input" required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Postal Code *</label>
                  <input
                    value={addrForm.postalCode}
                    onChange={(e) => setAddrForm({ ...addrForm, postalCode: e.target.value })}
                    className="input" required
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Country *</label>
                <input
                  value={addrForm.country}
                  onChange={(e) => setAddrForm({ ...addrForm, country: e.target.value })}
                  className="input" required
                />
              </div>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={addrForm.principal}
                  onChange={(e) => setAddrForm({ ...addrForm, principal: e.target.checked })}
                />
                <span className="text-sm text-gray-700">Set as default address</span>
              </label>
              <div className="flex gap-3">
                <button type="submit" disabled={addAddress.isPending} className="btn-primary text-sm">
                  {addAddress.isPending ? 'Saving...' : 'Save Address'}
                </button>
                <button
                  type="button"
                  onClick={() => { setShowAddressForm(false); setAddrError(''); }}
                  className="btn-secondary text-sm"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          {!profile?.addresses?.length ? (
            <p className="text-gray-500 text-sm">No addresses saved yet.</p>
          ) : (
            <div className="space-y-3">
              {profile.addresses.map((addr: any) => (
                <div
                  key={addr.id}
                  className={`flex items-start justify-between p-3 rounded-xl border-2 ${
                    addr.principal ? 'border-blue-200 bg-blue-50' : 'border-gray-100'
                  }`}
                >
                  <div>
                    <p className="font-medium text-sm">{addr.street}</p>
                    <p className="text-sm text-gray-500">{addr.postalCode} {addr.city}, {addr.country}</p>
                    {addr.principal && (
                      <span className="badge bg-blue-100 text-blue-700 text-xs mt-1">Default</span>
                    )}
                  </div>
                  <button
                    onClick={() => deleteAddress.mutate(addr.id)}
                    disabled={deleteAddress.isPending}
                    className="text-red-400 hover:text-red-600 disabled:opacity-40"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
