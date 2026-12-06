'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import AdminLayout from '@/components/AdminLayout';
import LoadingSpinner from '@/components/LoadingSpinner';
import Pagination from '@/components/Pagination';
import { Search, UserCheck, UserX } from 'lucide-react';
import api from '@/lib/api';

export default function AdminUsersPage() {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['admin-users', search, page],
    queryFn: async () => {
      const params = new URLSearchParams({ page: String(page), size: '20', ...(search && { search }) });
      const { data } = await api.get(`/api/users?${params}`);
      return data.data;
    },
  });

  const toggleStatus = useMutation({
    mutationFn: (userId: number) => api.put(`/api/users/${userId}/toggle-status`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-users'] }),
  });

  const roleColors: Record<string, string> = {
    ADMIN:    'bg-purple-50 text-purple-700 border border-purple-200',
    SELLER:   'bg-blue-50 text-blue-700 border border-blue-200',
    CUSTOMER: 'bg-slate-100 text-slate-600 border border-slate-200',
  };

  return (
    <AdminLayout>
      <div className="page-header">
        <h1 className="page-title">User Management</h1>
        <span className="text-sm text-slate-500">{data?.totalElements || 0} users</span>
      </div>

      <div className="card mb-6">
        <div className="relative">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(0); }}
            className="input pl-10"
            placeholder="Search by name or email..."
          />
        </div>
      </div>

      {isLoading ? <LoadingSpinner /> : (
        <>
          <div className="table-wrapper">
            <table className="w-full">
              <thead className="table-header">
                <tr>
                  {['User', 'Email', 'Role', 'Status', 'Joined', 'Actions'].map((h) => (
                    <th key={h} className="table-th">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {data?.content?.map((user: any) => (
                  <tr key={user.id} className="table-row">
                    <td className="table-td font-medium text-slate-900">{user.firstName} {user.lastName}</td>
                    <td className="table-td text-slate-500">{user.email}</td>
                    <td className="table-td">
                      <span className={`badge ${roleColors[user.role] || 'bg-slate-100 text-slate-600'}`}>{user.role}</span>
                    </td>
                    <td className="table-td">
                      <span className={`badge ${user.active ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-red-50 text-red-700 border border-red-200'}`}>
                        {user.active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="table-td text-slate-400">{new Date(user.createdAt).toLocaleDateString()}</td>
                    <td className="table-td">
                      <button
                        onClick={() => toggleStatus.mutate(user.id)}
                        className={`flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg font-medium transition-colors ${
                          user.active ? 'text-red-600 hover:bg-red-50' : 'text-emerald-600 hover:bg-emerald-50'
                        }`}
                      >
                        {user.active ? <UserX size={13} /> : <UserCheck size={13} />}
                        {user.active ? 'Deactivate' : 'Activate'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination page={data?.page || 0} totalPages={data?.totalPages || 0} onPageChange={setPage} />
        </>
      )}
    </AdminLayout>
  );
}
