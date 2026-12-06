'use client';

import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useParams, useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import LoadingSpinner from '@/components/LoadingSpinner';
import OrderStatusBadge from '@/components/OrderStatusBadge';
import { Star, ShoppingCart, Package } from 'lucide-react';
import api from '@/lib/api';
import { Product, Review, PageResponse } from '@/types';
import { useAuthStore } from '@/store/authStore';
import { useCartStore } from '@/store/cartStore';

export default function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuthStore();
  const { incrementCount } = useCartStore();
  const router = useRouter();

  const [selectedVariantId, setSelectedVariantId] = useState<number | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [addingToCart, setAddingToCart] = useState(false);
  const [cartMessage, setCartMessage] = useState('');
  const [mounted, setMounted] = useState(false);

  useEffect(() => { setMounted(true); }, []);

  const { data: product, isLoading } = useQuery({
    queryKey: ['product', id],
    queryFn: async () => {
      const { data } = await api.get<{ data: Product }>(`/api/products/${id}`);
      return data.data;
    },
  });

  const { data: reviews } = useQuery({
    queryKey: ['reviews', id],
    queryFn: async () => {
      const { data } = await api.get<{ data: PageResponse<Review> }>(`/api/reviews/product/${id}`);
      return data.data;
    },
  });

  const handleAddToCart = async () => {
    if (!user || user.role !== 'CUSTOMER') { router.push('/login'); return; }
    setAddingToCart(true);
    try {
      await api.post('/api/cart/items', {
        productId: Number(id),
        variantId: selectedVariantId,
        quantity,
      });
      incrementCount();
      setCartMessage('Added to cart!');
      setTimeout(() => setCartMessage(''), 3000);
    } catch (err: any) {
      setCartMessage(err.response?.data?.message || 'Error');
    } finally {
      setAddingToCart(false);
    }
  };

  if (isLoading) return <><Navbar /><LoadingSpinner /></>;
  if (!product) return <><Navbar /><div className="p-8 text-center">Product not found</div></>;

  const displayPrice = product.hasPromo ? product.promoPrice! : product.price;
  const selectedVariant = product.variants.find((v) => v.id === selectedVariantId);
  const finalPrice = selectedVariant ? displayPrice + selectedVariant.priceDelta : displayPrice;

  // Group variants by attribute
  const variantGroups = product.variants.reduce((acc, v) => {
    if (!acc[v.attribute]) acc[v.attribute] = [];
    acc[v.attribute].push(v);
    return acc;
  }, {} as Record<string, typeof product.variants>);

  return (
    <>
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Images */}
          <div>
            <div className="aspect-square rounded-2xl overflow-hidden bg-gray-100">
              <img
                src={product.images?.[0] || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600'}
                alt={product.name}
                className="w-full h-full object-cover"
              />
            </div>
            {product.images?.length > 1 && (
              <div className="flex gap-2 mt-4">
                {product.images.slice(1, 4).map((img, i) => (
                  <div key={i} className="w-20 h-20 rounded-lg overflow-hidden bg-gray-100">
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Info */}
          <div>
            {/* Categories */}
            <div className="flex gap-2 mb-3">
              {product.categories?.map((cat) => (
                <span key={cat.id} className="badge bg-blue-100 text-blue-700">{cat.name}</span>
              ))}
            </div>

            <h1 className="text-3xl font-bold text-gray-900 mb-4">{product.name}</h1>

            {/* Rating */}
            <div className="flex items-center gap-2 mb-4">
              <div className="flex">
                {[1,2,3,4,5].map((s) => (
                  <Star key={s} size={18}
                    className={s <= Math.round(product.averageRating) ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'} />
                ))}
              </div>
              <span className="text-gray-600 text-sm">
                {product.averageRating?.toFixed(1)} ({product.reviewCount} reviews)
              </span>
            </div>

            {/* Price */}
            <div className="flex items-center gap-3 mb-6">
              <span className="text-4xl font-bold text-gray-900">€{Number(finalPrice).toFixed(2)}</span>
              {product.hasPromo && (
                <>
                  <span className="text-xl text-gray-400 line-through">€{Number(product.price).toFixed(2)}</span>
                  <span className="badge bg-red-100 text-red-700 text-sm">-{product.discountPercent}%</span>
                </>
              )}
            </div>

            {/* Variants */}
            {Object.entries(variantGroups).map(([attr, variants]) => (
              <div key={attr} className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2 capitalize">{attr}</label>
                <div className="flex gap-2 flex-wrap">
                  {variants.map((v) => (
                    <button
                      key={v.id}
                      onClick={() => setSelectedVariantId(v.id === selectedVariantId ? null : v.id)}
                      disabled={v.additionalStock === 0}
                      className={`px-4 py-2 rounded-lg border-2 text-sm font-medium transition-colors ${
                        selectedVariantId === v.id
                          ? 'border-blue-600 bg-blue-50 text-blue-700'
                          : 'border-gray-200 hover:border-gray-300'
                      } disabled:opacity-40 disabled:cursor-not-allowed`}
                    >
                      {v.value}
                      {v.priceDelta !== 0 && (
                        <span className="ml-1 text-xs">
                          ({v.priceDelta > 0 ? '+' : ''}€{v.priceDelta})
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            ))}

            {/* Quantity */}
            <div className="flex items-center gap-4 mb-6">
              <label className="text-sm font-medium text-gray-700">Quantity</label>
              <div className="flex items-center border border-gray-300 rounded-lg">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="px-3 py-2 hover:bg-gray-50"
                >-</button>
                <span className="px-4 py-2 font-medium">{quantity}</span>
                <button
                  onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                  className="px-3 py-2 hover:bg-gray-50"
                >+</button>
              </div>
              <span className="text-sm text-gray-500">{product.stock} available</span>
            </div>

            {/* Add to cart */}
            {mounted && user?.role === 'CUSTOMER' && (
              <button
                onClick={handleAddToCart}
                disabled={addingToCart || product.stock === 0}
                className="btn-primary w-full py-4 text-lg flex items-center justify-center gap-2"
              >
                <ShoppingCart size={20} />
                {product.stock === 0 ? 'Out of Stock' : addingToCart ? 'Adding...' : 'Add to Cart'}
              </button>
            )}

            {cartMessage && (
              <p className={`mt-2 text-sm text-center ${cartMessage.includes('Error') ? 'text-red-500' : 'text-green-600'}`}>
                {cartMessage}
              </p>
            )}

            {/* Seller info */}
            {product.seller && (
              <div className="mt-6 p-4 bg-gray-50 rounded-xl">
                <p className="text-sm text-gray-500">Sold by</p>
                <p className="font-semibold">{product.seller.shopName}</p>
                <div className="flex items-center gap-1 mt-1">
                  <Star size={14} className="fill-yellow-400 text-yellow-400" />
                  <span className="text-sm">{product.seller.averageRating?.toFixed(1)}</span>
                </div>
              </div>
            )}

            {/* Description */}
            <div className="mt-6">
              <h3 className="font-semibold text-gray-900 mb-2">Description</h3>
              <p className="text-gray-600 leading-relaxed">{product.description}</p>
            </div>
          </div>
        </div>

        {/* Reviews */}
        <section className="mt-16">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Customer Reviews</h2>
          {!reviews?.content?.length ? (
            <p className="text-gray-500">No reviews yet.</p>
          ) : (
            <div className="space-y-4">
              {reviews.content.map((review) => (
                <div key={review.id} className="card">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-medium">{review.customerName}</p>
                      <div className="flex mt-1">
                        {[1,2,3,4,5].map((s) => (
                          <Star key={s} size={14}
                            className={s <= review.rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'} />
                        ))}
                      </div>
                    </div>
                    <span className="text-sm text-gray-400">
                      {new Date(review.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  {review.comment && <p className="mt-3 text-gray-600">{review.comment}</p>}
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </>
  );
}
