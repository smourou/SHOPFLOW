'use client';

import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import LoadingSpinner from '@/components/LoadingSpinner';
import { MapPin, CreditCard } from 'lucide-react';
import api from '@/lib/api';
import { Cart } from '@/types';

interface AddressResponse {
  id: number;
  street: string;
  city: string;
  postalCode: string;
  country: string;
  principal: boolean;
}

export default function CheckoutPage() {
  const router = useRouter();
  const [selectedAddressId, setSelectedAddressId] = useState<number | null>(null);
  const [error, setError] = useState('');

  const { data: cart, isLoading: cartLoading } = useQuery({
    queryKey: ['cart'],
    queryFn: async () => {
      const { data } = await api.get<{ data: Cart }>('/api/cart');
      return data.data;
    },
  });

  const { data: addresses, isLoading: addrLoading } = useQuery({
    queryKey: ['addresses'],
    queryFn: async () => {
      const { data } = await api.get<{ data: AddressResponse[] }>('/api/users/me/addresses');
      if (data.data.length > 0) {
        const principal = data.data.find((a) => a.principal);
        setSelectedAddressId(principal?.id || data.data[0].id);
      }
      return data.data;
    },
  });

  const placeOrder = useMutation({
    mutationFn: () => api.post('/api/orders', { addressId: selectedAddressId }),
    onSuccess: (res) => {
      router.push(`/customer/orders/${res.data.data.id}?success=true`);
    },
    onError: (err: any) => setError(err.response?.data?.message || 'Order failed'),
  });

  if (cartLoading || addrLoading) return <><Navbar /><LoadingSpinner /></>;

  return (
    <>
      <Navbar />
      <div className="max-w-4xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Checkout</h1>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Delivery address */}
          <div>
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <MapPin size={20} /> Delivery Address
            </h2>

            {!addresses?.length ? (
              <div className="card text-center">
                <p className="text-gray-500 mb-4">No addresses saved</p>
                <button
                  onClick={() => router.push('/profile')}
                  className="btn-secondary"
                >
                  Add an address
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {addresses.map((addr) => (
                  <label
                    key={addr.id}
                    className={`flex items-start gap-3 p-4 border-2 rounded-xl cursor-pointer transition-colors ${
                      selectedAddressId === addr.id
                        ? 'border-blue-600 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <input
                      type="radio"
                      name="address"
                      value={addr.id}
                      checked={selectedAddressId === addr.id}
                      onChange={() => setSelectedAddressId(addr.id)}
                      className="mt-1"
                    />
                    <div>
                      <p className="font-medium">{addr.street}</p>
                      <p className="text-sm text-gray-600">{addr.postalCode} {addr.city}, {addr.country}</p>
                      {addr.principal && <span className="badge bg-blue-100 text-blue-700 mt-1">Default</span>}
                    </div>
                  </label>
                ))}
              </div>
            )}
          </div>

          {/* Order summary */}
          <div>
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <CreditCard size={20} /> Order Summary
            </h2>

            <div className="card">
              <div className="space-y-3 mb-4">
                {cart?.items.map((item) => (
                  <div key={item.id} className="flex justify-between text-sm">
                    <span className="text-gray-600">
                      {item.productName} {item.variantValue && `(${item.variantValue})`} x{item.quantity}
                    </span>
                    <span>€{Number(item.lineTotal).toFixed(2)}</span>
                  </div>
                ))}
              </div>

              <div className="border-t pt-3 space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Subtotal</span>
                  <span>€{Number(cart?.subtotal).toFixed(2)}</span>
                </div>
                {cart?.discountAmount && cart.discountAmount > 0 && (
                  <div className="flex justify-between text-green-600">
                    <span>Discount ({cart.appliedCouponCode})</span>
                    <span>-€{Number(cart.discountAmount).toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-gray-600">Shipping</span>
                  <span>{cart?.shippingFee === 0 ? 'Free' : `€${Number(cart?.shippingFee).toFixed(2)}`}</span>
                </div>
                <div className="flex justify-between font-bold text-lg border-t pt-2">
                  <span>Total</span>
                  <span>€{Number(cart?.total).toFixed(2)}</span>
                </div>
              </div>

              <div className="mt-4 p-3 bg-yellow-50 rounded-lg text-sm text-yellow-700">
                Payment is simulated — no real transaction will occur.
              </div>

              <button
                onClick={() => placeOrder.mutate()}
                disabled={!selectedAddressId || placeOrder.isPending}
                className="btn-primary w-full mt-4 py-3"
              >
                {placeOrder.isPending ? 'Placing order...' : 'Place Order'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
