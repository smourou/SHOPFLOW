'use client';

import Link from 'next/link';
import { Star, ShoppingCart, TrendingUp } from 'lucide-react';
import { Product } from '@/types';
import api from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import { useCartStore } from '@/store/cartStore';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

interface Props { product: Product; }

export default function ProductCard({ product }: Props) {
  const { user } = useAuthStore();
  const { incrementCount } = useCartStore();
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState(false);

  useEffect(() => { setMounted(true); }, []);

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (!user || user.role !== 'CUSTOMER') { router.push('/login'); return; }
    setAdding(true);
    try {
      await api.post('/api/cart/items', { productId: product.id, quantity: 1 });
      incrementCount();
      setAdded(true);
      setTimeout(() => setAdded(false), 2000);
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error adding to cart');
    } finally {
      setAdding(false);
    }
  };

  const displayPrice = product.hasPromo ? product.promoPrice : product.price;
  const image = product.images?.[0] || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400';

  return (
    <Link href={`/product/${product.id}`} className="group block">
      <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden hover:shadow-lg hover:border-slate-200 hover:-translate-y-0.5 transition-all duration-200">
        {/* Image */}
        <div className="relative aspect-square overflow-hidden bg-slate-50">
          <img
            src={image}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
          {product.hasPromo && (
            <div className="absolute top-3 left-3">
              <span className="badge bg-red-500 text-white font-semibold shadow-sm">
                -{product.discountPercent}%
              </span>
            </div>
          )}
          {product.salesCount > 50 && (
            <div className="absolute top-3 right-3">
              <span className="badge bg-amber-500 text-white font-semibold shadow-sm flex items-center gap-1">
                <TrendingUp size={10} /> Hot
              </span>
            </div>
          )}
          {product.stock === 0 && (
            <div className="absolute inset-0 bg-white/60 backdrop-blur-sm flex items-center justify-center">
              <span className="badge bg-slate-800 text-white text-sm px-3 py-1">Out of stock</span>
            </div>
          )}
        </div>

        {/* Info */}
        <div className="p-4">
          <h3 className="font-semibold text-slate-900 text-sm line-clamp-2 mb-2 leading-snug">{product.name}</h3>

          {/* Rating */}
          <div className="flex items-center gap-1.5 mb-3">
            <div className="flex">
              {[1,2,3,4,5].map((s) => (
                <Star key={s} size={11}
                  className={s <= Math.round(product.averageRating || 0)
                    ? 'fill-amber-400 text-amber-400'
                    : 'text-slate-200 fill-slate-200'} />
              ))}
            </div>
            <span className="text-xs text-slate-400">({product.reviewCount || 0})</span>
          </div>

          {/* Price + Cart */}
          <div className="flex items-center justify-between gap-2">
            <div>
              <span className="text-lg font-bold text-slate-900">
                €{Number(displayPrice).toFixed(2)}
              </span>
              {product.hasPromo && (
                <span className="text-xs text-slate-400 line-through ml-1.5">
                  €{Number(product.price).toFixed(2)}
                </span>
              )}
            </div>

            {mounted && user?.role === 'CUSTOMER' && product.stock > 0 && (
              <button
                onClick={handleAddToCart}
                disabled={adding}
                className={`shrink-0 w-9 h-9 rounded-xl flex items-center justify-center transition-all duration-200 ${
                  added
                    ? 'bg-emerald-500 text-white'
                    : 'bg-indigo-600 text-white hover:bg-indigo-700 active:scale-90'
                } disabled:opacity-60`}
                aria-label="Add to cart"
              >
                <ShoppingCart size={15} />
              </button>
            )}
          </div>

          {product.stock > 0 && product.stock <= 5 && (
            <p className="text-xs text-orange-500 mt-2 font-medium">Only {product.stock} left!</p>
          )}
        </div>
      </div>
    </Link>
  );
}
