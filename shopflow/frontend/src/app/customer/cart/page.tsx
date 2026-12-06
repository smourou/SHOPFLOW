'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import LoadingSpinner from '@/components/LoadingSpinner';
import EmptyState from '@/components/EmptyState';
import { Trash2, Plus, Minus, Tag, ShoppingBag } from 'lucide-react';
import api from '@/lib/api';
import { Cart } from '@/types';

export default function CartPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [couponCode, setCouponCode] = useState('');
  const [couponError, setCouponError] = useState('');

  const { data: cart, isLoading } = useQuery({
    queryKey: ['cart'],
    queryFn: async () => {
      const { data } = await api.get<{ data: Cart }>('/api/cart');
      return data.data;
    },
  });

  const updateItem = useMutation({
    mutationFn: ({ itemId, quantity }: { itemId: number; quantity: number }) =>
      api.put(`/api/cart/items/${itemId}`, { quantity }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['cart'] }),
  });

  const removeItem = useMutation({
    mutationFn: (itemId: number) => api.delete(`/api/cart/items/${itemId}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['cart'] }),
  });

  const applyCoupon = useMutation({
    mutationFn: (code: string) => api.post('/api/cart/coupon', { code }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cart'] });
      setCouponError('');
    },
    onError: (err: any) => setCouponError(err.response?.data?.message || 'Invalid coupon'),
  });

  const removeCoupon = useMutation({
    mutationFn: () => api.delete('/api/cart/coupon'),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['cart'] }),
  });

  if (isLoading) return <><Navbar /><LoadingSpinner /></>;

  return (
    <>
      <Navbar />
      <div className="max-w-6xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Shopping Cart</h1>

        {!cart?.items?.length ? (
          <EmptyState title="Your cart is empty" description="Add some products to get started" />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Items */}
            <div className="lg:col-span-2 space-y-4">
              {cart.items.map((item) => (
                <div key={item.id} className="card flex gap-4">
                  <div className="w-20 h-20 rounded-lg overflow-hidden bg-gray-100 shrink-0">
                    {item.productImage && (
                      <img src={item.productImage} alt={item.productName} className="w-full h-full object-cover" />
                    )}
                  </div>
                  <div className="flex-1">
                    <h3 className="font-medium text-gray-900">{item.productName}</h3>
                    {item.variantValue && (
                      <p className="text-sm text-gray-500">{item.variantAttribute}: {item.variantValue}</p>
                    )}
                    <p className="text-blue-600 font-semibold mt-1">€{Number(item.unitPrice).toFixed(2)}</p>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <button
                      onClick={() => removeItem.mutate(item.id)}
                      className="text-gray-400 hover:text-red-500"
                    >
                      <Trash2 size={16} />
                    </button>
                    <div className="flex items-center border border-gray-200 rounded-lg">
                      <button
                        onClick={() => updateItem.mutate({ itemId: item.id, quantity: item.quantity - 1 })}
                        className="px-2 py-1 hover:bg-gray-50"
                      >
                        <Minus size={14} />
                      </button>
                      <span className="px-3 text-sm font-medium">{item.quantity}</span>
                      <button
                        onClick={() => updateItem.mutate({ itemId: item.id, quantity: item.quantity + 1 })}
                        disabled={item.quantity >= item.availableStock}
                        className="px-2 py-1 hover:bg-gray-50 disabled:opacity-40"
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                    <p className="text-sm font-semibold">€{Number(item.lineTotal).toFixed(2)}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Summary */}
            <div className="space-y-4">
              {/* Coupon */}
              <div className="card">
                <h3 className="font-semibold mb-3 flex items-center gap-2">
                  <Tag size={16} /> Coupon Code
                </h3>
                {cart.appliedCouponCode ? (
                  <div className="flex items-center justify-between bg-green-50 p-3 rounded-lg">
                    <span className="text-green-700 font-medium">{cart.appliedCouponCode}</span>
                    <button onClick={() => removeCoupon.mutate()} className="text-red-500 text-sm">Remove</button>
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <input
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                      className="input text-sm flex-1"
                      placeholder="WELCOME10"
                    />
                    <button
                      onClick={() => applyCoupon.mutate(couponCode)}
                      className="btn-primary text-sm px-3"
                    >
                      Apply
                    </button>
                  </div>
                )}
                {couponError && <p className="text-red-500 text-xs mt-2">{couponError}</p>}
              </div>

              {/* Order summary */}
              <div className="card">
                <h3 className="font-semibold mb-4">Order Summary</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Subtotal</span>
                    <span>€{Number(cart.subtotal).toFixed(2)}</span>
                  </div>
                  {cart.discountAmount > 0 && (
                    <div className="flex justify-between text-green-600">
                      <span>Discount</span>
                      <span>-€{Number(cart.discountAmount).toFixed(2)}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-gray-600">Shipping</span>
                    <span>{cart.shippingFee === 0 ? 'Free' : `€${Number(cart.shippingFee).toFixed(2)}`}</span>
                  </div>
                  <div className="border-t pt-2 flex justify-between font-bold text-lg">
                    <span>Total</span>
                    <span>€{Number(cart.total).toFixed(2)}</span>
                  </div>
                </div>

                <button
                  onClick={() => router.push('/customer/checkout')}
                  className="btn-primary w-full mt-4 py-3 flex items-center justify-center gap-2"
                >
                  <ShoppingBag size={18} />
                  Proceed to Checkout
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
