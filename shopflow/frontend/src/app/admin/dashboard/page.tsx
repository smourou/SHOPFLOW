'use client';

import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import AdminLayout from '@/components/AdminLayout';
import LoadingSpinner from '@/components/LoadingSpinner';
import OrderStatusBadge from '@/components/OrderStatusBadge';
import { TrendingUp, Users, Package, ShoppingBag, ArrowUpRight } from 'lucide-react';
import api from '@/lib/api';

export default function AdminDashboardPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['admin-dashboard'],
    queryFn: async () => {
      const { data } = await api.get('/api/dashboard/admin');
      return data.data;
    },
  });

  if (isLoading) return <AdminLayout><LoadingSpinner /></AdminLayout>;

  const stats = [
    { label: 'Total Revenue', value: `€${Number(data?.totalRevenue || 0).toFixed(2)}`, icon: TrendingUp, color: 'bg-emerald-50 text-emerald-600', change: '+12%' },
    { label: 'Total Orders',  value: data?.totalOrders || 0,  icon: ShoppingBag, color: 'bg-blue-50 text-blue-600',    change: '+8%' },
    { label: 'Total Users',   value: data?.totalUsers || 0,   icon: Users,       color: 'bg-violet-50 text-violet-600', change: '+5%' },
    { label: 'Products',      value: data?.totalProducts || 0, icon: Package,    color: 'bg-amber-50 text-amber-600',   change: '+3%' },
  ];

  return (
    <AdminLayout>
      <div className="page-header">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="text-sm text-slate-500 mt-0.5">Welcome back, here's what's happening</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {stats.map((stat) => (
          <div key={stat.label} className="card">
            <div className="flex items-start justify-between mb-3">
              <div className={`stat-icon ${stat.color}`}>
                <stat.icon size={20} />
              </div>
              <span className="text-xs font-medium text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                {stat.change}
              </span>
            </div>
            <p className="text-2xl font-bold text-slate-900">{stat.value}</p>
            <p className="text-sm text-slate-500 mt-0.5">{stat.label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Top products */}
        <div className="card">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-semibold text-slate-900">Top Selling Products</h2>
          </div>
          {!data?.topProducts?.length ? (
            <p className="text-sm text-slate-400">No data yet</p>
          ) : (
            <div className="space-y-3">
              {data.topProducts.map((p: any, i: number) => (
                <div key={p.id} className="flex items-center gap-3">
                  <span className="w-6 h-6 rounded-lg bg-indigo-50 text-indigo-600 text-xs font-bold flex items-center justify-center shrink-0">
                    {i + 1}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-800 truncate">{p.name}</p>
                  </div>
                  <span className="text-xs text-slate-500 shrink-0">{p.salesCount} sold</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent orders */}
        <div className="card">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-semibold text-slate-900">Recent Orders</h2>
          </div>
          {!data?.recentOrders?.length ? (
            <p className="text-sm text-slate-400">No orders yet</p>
          ) : (
            <div className="space-y-3">
              {data.recentOrders.map((order: any) => (
                <div key={order.id} className="flex items-center justify-between">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-800 truncate">{order.orderNumber}</p>
                    <p className="text-xs text-slate-400">{order.customerName}</p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <OrderStatusBadge status={order.status} />
                    <span className="text-sm font-semibold text-slate-900">€{Number(order.totalAmount).toFixed(2)}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Quick links */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { href: '/admin/users',      label: 'Manage Users',    icon: Users },
          { href: '/admin/categories', label: 'Categories',      icon: Package },
          { href: '/admin/coupons',    label: 'Coupons',         icon: TrendingUp },
          { href: '/admin/reviews',    label: 'Reviews',         icon: ShoppingBag },
        ].map((link) => (
          <Link key={link.href} href={link.href}
            className="card hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 flex items-center justify-between group">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-indigo-50 rounded-xl flex items-center justify-center">
                <link.icon size={17} className="text-indigo-600" />
              </div>
              <span className="text-sm font-medium text-slate-700">{link.label}</span>
            </div>
            <ArrowUpRight size={15} className="text-slate-300 group-hover:text-indigo-500 transition-colors" />
          </Link>
        ))}
      </div>
    </AdminLayout>
  );
}
