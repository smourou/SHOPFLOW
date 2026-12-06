'use client';

import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import SellerLayout from '@/components/SellerLayout';
import LoadingSpinner from '@/components/LoadingSpinner';
import OrderStatusBadge from '@/components/OrderStatusBadge';
import { TrendingUp, Package, Clock, AlertTriangle, ArrowUpRight, Plus } from 'lucide-react';
import api from '@/lib/api';

export default function SellerDashboardPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['seller-dashboard'],
    queryFn: async () => {
      const { data } = await api.get('/api/dashboard/seller');
      return data.data;
    },
  });

  if (isLoading) return <SellerLayout><LoadingSpinner /></SellerLayout>;

  const stats = [
    { label: 'Revenue',       value: `€${Number(data?.totalRevenue || 0).toFixed(2)}`, icon: TrendingUp, color: 'bg-emerald-50 text-emerald-600' },
    { label: 'Pending Orders',value: data?.pendingOrders || 0,  icon: Clock,          color: 'bg-amber-50 text-amber-600' },
    { label: 'Products',      value: data?.totalProducts || 0,  icon: Package,        color: 'bg-blue-50 text-blue-600' },
    { label: 'Low Stock',     value: data?.lowStockCount || 0,  icon: AlertTriangle,  color: 'bg-red-50 text-red-600' },
  ];

  return (
    <SellerLayout>
      <div className="page-header">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="text-sm text-slate-500 mt-0.5">Your store overview</p>
        </div>
        <Link href="/seller/products/new" className="btn-primary">
          <Plus size={16} /> Add Product
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {stats.map((stat) => (
          <div key={stat.label} className="card">
            <div className={`stat-icon ${stat.color} mb-3`}>
              <stat.icon size={20} />
            </div>
            <p className="text-2xl font-bold text-slate-900">{stat.value}</p>
            <p className="text-sm text-slate-500 mt-0.5">{stat.label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Low stock alert */}
        {data?.lowStockProducts?.length > 0 && (
          <div className="card border-orange-100">
            <h2 className="font-semibold text-slate-900 mb-4 flex items-center gap-2">
              <AlertTriangle size={16} className="text-orange-500" />
              Low Stock Alert
            </h2>
            <div className="space-y-2">
              {data.lowStockProducts.map((p: any) => (
                <div key={p.id} className="flex items-center justify-between py-2 border-b border-slate-50 last:border-0">
                  <span className="text-sm text-slate-700 font-medium">{p.name}</span>
                  <span className="badge bg-orange-50 text-orange-700 border border-orange-100">
                    {p.stock} left
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Recent orders */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-slate-900">Recent Orders</h2>
            <Link href="/seller/orders" className="text-xs text-indigo-600 hover:underline flex items-center gap-1">
              View all <ArrowUpRight size={12} />
            </Link>
          </div>
          {!data?.recentOrders?.length ? (
            <p className="text-sm text-slate-400">No orders yet</p>
          ) : (
            <div className="space-y-3">
              {data.recentOrders.map((order: any) => (
                <div key={order.id} className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-800">{order.orderNumber}</p>
                    <p className="text-xs text-slate-400">{order.customerName}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <OrderStatusBadge status={order.status} />
                    <span className="text-sm font-bold text-slate-900">€{Number(order.totalAmount).toFixed(2)}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </SellerLayout>
  );
}
