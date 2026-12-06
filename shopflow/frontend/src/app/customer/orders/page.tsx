'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import LoadingSpinner from '@/components/LoadingSpinner';
import EmptyState from '@/components/EmptyState';
import OrderStatusBadge from '@/components/OrderStatusBadge';
import Pagination from '@/components/Pagination';
import api from '@/lib/api';
import { Order, PageResponse } from '@/types';

export default function MyOrdersPage() {
  const [page, setPage] = useState(0);

  const { data, isLoading } = useQuery({
    queryKey: ['my-orders', page],
    queryFn: async () => {
      const { data } = await api.get<{ data: PageResponse<Order> }>(`/api/orders/my?page=${page}&size=10`);
      return data.data;
    },
  });

  return (
    <>
      <Navbar />
      <div className="max-w-4xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">My Orders</h1>

        {isLoading ? (
          <LoadingSpinner />
        ) : !data?.content?.length ? (
          <EmptyState title="No orders yet" description="Start shopping to see your orders here" />
        ) : (
          <>
            <div className="space-y-4">
              {data.content.map((order) => (
                <Link key={order.id} href={`/customer/orders/${order.id}`}>
                  <div className="card hover:shadow-md transition-shadow cursor-pointer">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="font-semibold text-gray-900">{order.orderNumber}</p>
                        <p className="text-sm text-gray-500 mt-1">
                          {new Date(order.createdAt).toLocaleDateString('fr-FR', {
                            year: 'numeric', month: 'long', day: 'numeric'
                          })}
                        </p>
                        <p className="text-sm text-gray-500">{order.items.length} item(s)</p>
                      </div>
                      <div className="text-right">
                        <OrderStatusBadge status={order.status} />
                        <p className="font-bold text-lg mt-2">€{Number(order.totalAmount).toFixed(2)}</p>
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
            <Pagination page={data.page} totalPages={data.totalPages} onPageChange={setPage} />
          </>
        )}
      </div>
    </>
  );
}
