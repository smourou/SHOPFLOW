'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import Navbar from '@/components/Navbar';
import LoadingSpinner from '@/components/LoadingSpinner';
import { Plus, Trash2 } from 'lucide-react';
import api from '@/lib/api';
import { Product, Category } from '@/types';

export default function EditProductPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    name: '', description: '', price: '', promoPrice: '', stock: '',
    images: [''], categoryIds: [] as number[],
  });
  const [variants, setVariants] = useState<
    { attribute: string; value: string; additionalStock: string; priceDelta: string }[]
  >([]);

  const { data: product, isLoading } = useQuery({
    queryKey: ['product-edit', id],
    queryFn: async () => {
      const { data } = await api.get<{ data: Product }>(`/api/products/${id}`);
      return data.data;
    },
  });

  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const { data } = await api.get<{ data: Category[] }>('/api/categories');
      return data.data;
    },
  });

  useEffect(() => {
    if (product) {
      setForm({
        name: product.name,
        description: product.description || '',
        price: String(product.price),
        promoPrice: product.promoPrice ? String(product.promoPrice) : '',
        stock: String(product.stock),
        images: product.images.length ? product.images : [''],
        categoryIds: product.categories.map((c) => c.id),
      });
      setVariants(
        product.variants.map((v) => ({
          attribute: v.attribute,
          value: v.value,
          additionalStock: String(v.additionalStock),
          priceDelta: String(v.priceDelta),
        }))
      );
    }
  }, [product]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await api.put(`/api/products/${id}`, {
        ...form,
        price: parseFloat(form.price),
        promoPrice: form.promoPrice ? parseFloat(form.promoPrice) : undefined,
        stock: parseInt(form.stock),
        images: form.images.filter(Boolean),
        variants: variants.map((v) => ({
          ...v,
          additionalStock: parseInt(v.additionalStock) || 0,
          priceDelta: parseFloat(v.priceDelta) || 0,
        })),
      });
      router.push('/seller/products');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to update product');
    } finally {
      setSubmitting(false);
    }
  };

  if (isLoading) return <><Navbar /><LoadingSpinner /></>;

  return (
    <>
      <Navbar />
      <div className="max-w-3xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Edit Product</h1>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">{error}</div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="card space-y-4">
            <h2 className="font-semibold">Basic Information</h2>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Product Name *</label>
              <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="input" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
              <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="input" rows={4} />
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Price (€) *</label>
                <input value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })}
                  className="input" type="number" step="0.01" min="0.01" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Promo Price (€)</label>
                <input value={form.promoPrice} onChange={(e) => setForm({ ...form, promoPrice: e.target.value })}
                  className="input" type="number" step="0.01" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Stock *</label>
                <input value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })}
                  className="input" type="number" min="0" required />
              </div>
            </div>
          </div>

          <div className="card">
            <h2 className="font-semibold mb-3">Categories</h2>
            <div className="flex flex-wrap gap-2">
              {categories?.map((cat) => (
                <label key={cat.id} className={`flex items-center gap-2 px-3 py-2 border-2 rounded-lg cursor-pointer transition-colors ${
                  form.categoryIds.includes(cat.id) ? 'border-blue-600 bg-blue-50' : 'border-gray-200'
                }`}>
                  <input type="checkbox" checked={form.categoryIds.includes(cat.id)}
                    onChange={(e) => setForm({
                      ...form,
                      categoryIds: e.target.checked
                        ? [...form.categoryIds, cat.id]
                        : form.categoryIds.filter((i) => i !== cat.id),
                    })} className="sr-only" />
                  <span className="text-sm">{cat.name}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="card">
            <h2 className="font-semibold mb-3">Images (URLs)</h2>
            <div className="space-y-2">
              {form.images.map((img, i) => (
                <div key={i} className="flex gap-2">
                  <input value={img} onChange={(e) => {
                    const imgs = [...form.images]; imgs[i] = e.target.value;
                    setForm({ ...form, images: imgs });
                  }} className="input text-sm" placeholder="https://..." />
                  {i > 0 && (
                    <button type="button" onClick={() => setForm({ ...form, images: form.images.filter((_, j) => j !== i) })}
                      className="text-red-500"><Trash2 size={16} /></button>
                  )}
                </div>
              ))}
              <button type="button" onClick={() => setForm({ ...form, images: [...form.images, ''] })}
                className="btn-secondary text-sm flex items-center gap-1">
                <Plus size={14} /> Add Image
              </button>
            </div>
          </div>

          <div className="card">
            <h2 className="font-semibold mb-3">Variants</h2>
            <div className="space-y-3">
              {variants.map((v, i) => (
                <div key={i} className="grid grid-cols-4 gap-2 items-end">
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">Attribute</label>
                    <input value={v.attribute} onChange={(e) => {
                      const vs = [...variants]; vs[i].attribute = e.target.value; setVariants(vs);
                    }} className="input text-sm" placeholder="size" />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">Value</label>
                    <input value={v.value} onChange={(e) => {
                      const vs = [...variants]; vs[i].value = e.target.value; setVariants(vs);
                    }} className="input text-sm" placeholder="XL" />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">Stock</label>
                    <input value={v.additionalStock} onChange={(e) => {
                      const vs = [...variants]; vs[i].additionalStock = e.target.value; setVariants(vs);
                    }} className="input text-sm" type="number" min="0" />
                  </div>
                  <div className="flex gap-2">
                    <div className="flex-1">
                      <label className="block text-xs text-gray-500 mb-1">Price Δ</label>
                      <input value={v.priceDelta} onChange={(e) => {
                        const vs = [...variants]; vs[i].priceDelta = e.target.value; setVariants(vs);
                      }} className="input text-sm" type="number" step="0.01" />
                    </div>
                    <button type="button" onClick={() => setVariants(variants.filter((_, j) => j !== i))}
                      className="text-red-500 mt-5"><Trash2 size={16} /></button>
                  </div>
                </div>
              ))}
              <button type="button"
                onClick={() => setVariants([...variants, { attribute: '', value: '', additionalStock: '0', priceDelta: '0' }])}
                className="btn-secondary text-sm flex items-center gap-1">
                <Plus size={14} /> Add Variant
              </button>
            </div>
          </div>

          <div className="flex gap-4">
            <button type="submit" disabled={submitting} className="btn-primary flex-1 py-3">
              {submitting ? 'Saving...' : 'Save Changes'}
            </button>
            <button type="button" onClick={() => router.back()} className="btn-secondary px-8">Cancel</button>
          </div>
        </form>
      </div>
    </>
  );
}
