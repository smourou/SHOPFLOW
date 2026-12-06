'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import SellerLayout from '@/components/SellerLayout';
import LoadingSpinner from '@/components/LoadingSpinner';
import EmptyState from '@/components/EmptyState';
import OrderStatusBadge from '@/components/OrderStatusBadge';
import Pagination from '@/components/Pagination';
import { ChevronDown } from 'lucide-react';
import api from '@/lib/api';
import { Order, OrderStatus, PageResponse } from '@/types';

const NEXT_STATUSES: Partial<Record<OrderStatus, OrderStatus>> = {
  PENDING: 'PAID',
  PAID: 'PROCESSING',
  PROCESSING: 'SHIPPED',
  SHIPPED: 'DELIVERED',
};

export default function SellerOrdersPage() {
  const [page, setPage] = useState(0);
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['seller-orders', page],
    queryFn: async () => {
      const { data } = await api.get<{ data: PageResponse<Order> }>(`/api/orders?page=${page}&size=15`);
      return data.data;
    },
  });

  const updateStatus = useMutation({
    mutationFn: ({ id, status }: { id: number; status: OrderStatus }) =>
      api.put(`/api/orders/${id}/status`, { status }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['seller-orders'] }),
  });

  return (
    <SellerLayout>
      <div className="page-header">
        <h1 className="page-title">Orders</h1>
        <span className="text-sm text-slate-500">{data?.totalElements || 0} orders</span>
      </div>

      {isLoading ? <LoadingSpinner /> : !data?.content?.length ? (
        <EmptyState title="No orders yet" />
      ) : (
        <>
          <div className="table-wrapper">
            <table className="w-full text-sm">
              <thead className="table-header">
                <tr>
                  {['Order #', 'Customer', 'Date', 'Items', 'Total', 'Status', 'Action'].map((h) => (
                    <th key={h} className="table-th">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {data.content.map((order) => {
                  const nextStatus = NEXT_STATUSES[order.status];
                  return (
                    <tr key={order.id} className="table-row">
                      <td className="table-td font-medium text-indigo-600">{order.orderNumber}</td>
                      <td className="table-td text-slate-700">{order.customerName}</td>
                      <td className="table-td text-slate-400">{new Date(order.createdAt).toLocaleDateString()}</td>
                      <td className="table-td text-slate-500">{order.items.length}</td>
                      <td className="table-td font-semibold text-slate-900">€{Number(order.totalAmount).toFixed(2)}</td>
                      <td className="table-td"><OrderStatusBadge status={order.status} /></td>
                      <td className="table-td">
                        {nextStatus && (
                          <button
                            onClick={() => updateStatus.mutate({ id: order.id, status: nextStatus })}
                            disabled={updateStatus.isPending}
                            className="text-xs bg-indigo-50 text-indigo-700 border border-indigo-100 px-3 py-1.5 rounded-lg hover:bg-indigo-100 transition-colors font-medium"
                          >
                            → {nextStatus}
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <Pagination page={data.page} totalPages={data.totalPages} onPageChange={setPage} />
        </>
      )}
    </SellerLayout>
  );
}
