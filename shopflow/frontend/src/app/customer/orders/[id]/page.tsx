'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useParams, useSearchParams } from 'next/navigation';
import Navbar from '@/components/Navbar';
import LoadingSpinner from '@/components/LoadingSpinner';
import OrderStatusBadge from '@/components/OrderStatusBadge';
import { CheckCircle, MapPin } from 'lucide-react';
import api from '@/lib/api';
import { Order } from '@/types';

export default function OrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const searchParams = useSearchParams();
  const isSuccess = searchParams.get('success') === 'true';
  const queryClient = useQueryClient();

  const { data: order, isLoading } = useQuery({
    queryKey: ['order', id],
    queryFn: async () => {
      const { data } = await api.get<{ data: Order }>(`/api/orders/${id}`);
      return data.data;
    },
  });

  const cancelOrder = useMutation({
    mutationFn: () => api.put(`/api/orders/${id}/cancel`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['order', id] }),
  });

  if (isLoading) return <><Navbar /><LoadingSpinner /></>;
  if (!order) return <><Navbar /><div className="p-8 text-center">Order not found</div></>;

  const canCancel = order.status === 'PENDING' || order.status === 'PAID';

  return (
    <>
      <Navbar />
      <div className="max-w-3xl mx-auto px-4 py-8">
        {isSuccess && (
          <div className="bg-green-50 border border-green-200 rounded-xl p-6 mb-8 flex items-center gap-4">
            <CheckCircle className="text-green-500" size={32} />
            <div>
              <h2 className="font-bold text-green-800 text-lg">Order placed successfully!</h2>
              <p className="text-green-600 text-sm">Your order {order.orderNumber} is being processed.</p>
            </div>
          </div>
        )}

        <div className="flex items-start justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{order.orderNumber}</h1>
            <p className="text-gray-500 text-sm mt-1">
              {new Date(order.createdAt).toLocaleDateString('fr-FR', { year: 'numeric', month: 'long', day: 'numeric' })}
            </p>
          </div>
          <OrderStatusBadge status={order.status} />
        </div>

        {/* Items */}
        <div className="card mb-6">
          <h2 className="font-semibold mb-4">Items</h2>
          <div className="space-y-3">
            {order.items.map((item) => (
              <div key={item.id} className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-lg bg-gray-100 overflow-hidden shrink-0">
                  {item.productImage && (
                    <img src={item.productImage} alt={item.productName} className="w-full h-full object-cover" />
                  )}
                </div>
                <div className="flex-1">
                  <p className="font-medium text-sm">{item.productName}</p>
                  {item.variantValue && (
                    <p className="text-xs text-gray-500">{item.variantAttribute}: {item.variantValue}</p>
                  )}
                </div>
                <div className="text-right text-sm">
                  <p className="text-gray-500">x{item.quantity} × €{Number(item.unitPrice).toFixed(2)}</p>
                  <p className="font-semibold">€{Number(item.lineTotal).toFixed(2)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Shipping & Summary */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div className="card">
            <h2 className="font-semibold mb-3 flex items-center gap-2">
              <MapPin size={16} /> Delivery Address
            </h2>
            <p className="text-sm text-gray-600">{order.shippingStreet}</p>
            <p className="text-sm text-gray-600">{order.shippingPostalCode} {order.shippingCity}</p>
            <p className="text-sm text-gray-600">{order.shippingCountry}</p>
          </div>

          <div className="card">
            <h2 className="font-semibold mb-3">Summary</h2>
            <div className="space-y-1 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Subtotal</span>
                <span>€{Number(order.subtotal).toFixed(2)}</span>
              </div>
              {order.discountAmount > 0 && (
                <div className="flex justify-between text-green-600">
                  <span>Discount</span>
                  <span>-€{Number(order.discountAmount).toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-gray-600">Shipping</span>
                <span>{order.shippingFee === 0 ? 'Free' : `€${Number(order.shippingFee).toFixed(2)}`}</span>
              </div>
              <div className="flex justify-between font-bold text-base border-t pt-2">
                <span>Total</span>
                <span>€{Number(order.totalAmount).toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>

        {canCancel && (
          <button
            onClick={() => cancelOrder.mutate()}
            disabled={cancelOrder.isPending}
            className="btn-secondary text-red-600 border-red-200 hover:bg-red-50"
          >
            {cancelOrder.isPending ? 'Cancelling...' : 'Cancel Order'}
          </button>
        )}
      </div>
    </>
  );
}
