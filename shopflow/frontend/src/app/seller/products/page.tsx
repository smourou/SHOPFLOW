'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import SellerLayout from '@/components/SellerLayout';
import LoadingSpinner from '@/components/LoadingSpinner';
import EmptyState from '@/components/EmptyState';
import Pagination from '@/components/Pagination';
import { Plus, Edit, Trash2, Star } from 'lucide-react';
import api from '@/lib/api';
import { Product, PageResponse } from '@/types';

export default function SellerProductsPage() {
  const [page, setPage] = useState(0);
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['seller-products', page],
    queryFn: async () => {
      const { data } = await api.get<{ data: PageResponse<Product> }>(`/api/products/my?page=${page}&size=12`);
      return data.data;
    },
  });

  const deactivate = useMutation({
    mutationFn: (id: number) => api.delete(`/api/products/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['seller-products'] }),
  });

  return (
    <SellerLayout>
      <div className="page-header">
        <h1 className="page-title">My Products</h1>
        <Link href="/seller/products/new" className="btn-primary">
          <Plus size={16} /> Add Product
        </Link>
      </div>

      {isLoading ? <LoadingSpinner /> : !data?.content?.length ? (
        <EmptyState title="No products yet" description="Create your first product to start selling" />
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {data.content.map((product) => (
              <div key={product.id} className="bg-white rounded-2xl border border-slate-100 overflow-hidden hover:shadow-md transition-all">
                <div className="aspect-video bg-slate-50 overflow-hidden">
                  <img
                    src={product.images?.[0] || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400'}
                    alt={product.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-4">
                  <h3 className="font-medium text-sm text-slate-900 line-clamp-2 mb-2">{product.name}</h3>
                  <div className="flex items-center gap-1 mb-3">
                    <Star size={12} className="fill-amber-400 text-amber-400" />
                    <span className="text-xs text-slate-500">{product.averageRating?.toFixed(1)}</span>
                  </div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="font-bold text-indigo-600">€{Number(product.price).toFixed(2)}</span>
                    <span className={`badge text-xs ${product.active ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-red-50 text-red-700 border border-red-200'}`}>
                      {product.active ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mb-3">Stock: {product.stock}</p>
                  <div className="flex gap-2">
                    <Link href={`/seller/products/${product.id}/edit`} className="flex-1 btn-secondary text-xs py-1.5 justify-center">
                      <Edit size={12} /> Edit
                    </Link>
                    <button
                      onClick={() => { if (confirm('Deactivate this product?')) deactivate.mutate(product.id); }}
                      className="flex-1 btn-danger text-xs py-1.5 justify-center"
                    >
                      <Trash2 size={12} /> Disable
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <Pagination page={data.page} totalPages={data.totalPages} onPageChange={setPage} />
        </>
      )}
    </SellerLayout>
  );
}
