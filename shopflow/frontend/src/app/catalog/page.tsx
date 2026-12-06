'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useSearchParams } from 'next/navigation';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import ProductCard from '@/components/ProductCard';
import LoadingSpinner from '@/components/LoadingSpinner';
import EmptyState from '@/components/EmptyState';
import Pagination from '@/components/Pagination';
import api from '@/lib/api';
import { PageResponse, Product, Category } from '@/types';
import { SlidersHorizontal, X, ChevronDown } from 'lucide-react';

export default function CatalogPage() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [page, setPage] = useState(0);
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [categoryId, setCategoryId] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortDir, setSortDir] = useState('desc');
  const [showFilters, setShowFilters] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ['products', page, search, categoryId, minPrice, maxPrice, sortBy, sortDir],
    queryFn: async () => {
      const params = new URLSearchParams({
        page: String(page), size: '12', sortBy, sortDir,
        ...(search && { search }),
        ...(categoryId && { categoryId }),
        ...(minPrice && { minPrice }),
        ...(maxPrice && { maxPrice }),
      });
      const { data } = await api.get<{ data: PageResponse<Product> }>(`/api/products?${params}`);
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

  const hasFilters = search || categoryId || minPrice || maxPrice;

  const clearFilters = () => {
    setSearch(''); setCategoryId(''); setMinPrice(''); setMaxPrice(''); setPage(0);
  };

  const sortOptions = [
    { value: 'createdAt-desc', label: 'Newest first' },
    { value: 'price-asc', label: 'Price: Low to High' },
    { value: 'price-desc', label: 'Price: High to Low' },
    { value: 'popularity-desc', label: 'Most popular' },
    { value: 'rating-desc', label: 'Best rated' },
  ];

  return (
    <>
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">

        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              {search ? `Results for "${search}"` : 'All Products'}
            </h1>
            {data && (
              <p className="text-sm text-slate-500 mt-0.5">{data.totalElements} products found</p>
            )}
          </div>
          <div className="flex items-center gap-3">
            {/* Sort */}
            <div className="relative">
              <select
                value={`${sortBy}-${sortDir}`}
                onChange={(e) => {
                  const [by, dir] = e.target.value.split('-');
                  setSortBy(by); setSortDir(dir); setPage(0);
                }}
                className="input py-2 pr-8 text-sm appearance-none cursor-pointer"
              >
                {sortOptions.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
              <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            </div>
            {/* Filter toggle (mobile) */}
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`btn-secondary py-2 lg:hidden ${showFilters ? 'border-indigo-300 text-indigo-600' : ''}`}
            >
              <SlidersHorizontal size={16} />
              Filters
            </button>
          </div>
        </div>

        <div className="flex gap-8">
          {/* Sidebar filters */}
          <aside className={`${showFilters ? 'block' : 'hidden'} lg:block w-full lg:w-60 shrink-0`}>
            <div className="card sticky top-24 space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="font-semibold text-slate-900 text-sm flex items-center gap-2">
                  <SlidersHorizontal size={15} /> Filters
                </h2>
                {hasFilters && (
                  <button onClick={clearFilters} className="text-xs text-indigo-600 hover:underline flex items-center gap-1">
                    <X size={12} /> Clear
                  </button>
                )}
              </div>

              {/* Search */}
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Search</label>
                <input
                  value={search}
                  onChange={(e) => { setSearch(e.target.value); setPage(0); }}
                  className="input text-sm"
                  placeholder="Search products..."
                />
              </div>

              {/* Category */}
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Category</label>
                <div className="space-y-1">
                  <button
                    onClick={() => { setCategoryId(''); setPage(0); }}
                    className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                      !categoryId ? 'bg-indigo-50 text-indigo-700 font-medium' : 'text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    All categories
                  </button>
                  {categories?.map((cat) => (
                    <button
                      key={cat.id}
                      onClick={() => { setCategoryId(String(cat.id)); setPage(0); }}
                      className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                        categoryId === String(cat.id) ? 'bg-indigo-50 text-indigo-700 font-medium' : 'text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {cat.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Price */}
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Price range</label>
                <div className="flex gap-2 items-center">
                  <input
                    value={minPrice}
                    onChange={(e) => { setMinPrice(e.target.value); setPage(0); }}
                    className="input text-sm"
                    placeholder="Min"
                    type="number"
                    min="0"
                  />
                  <span className="text-slate-300 shrink-0">—</span>
                  <input
                    value={maxPrice}
                    onChange={(e) => { setMaxPrice(e.target.value); setPage(0); }}
                    className="input text-sm"
                    placeholder="Max"
                    type="number"
                    min="0"
                  />
                </div>
              </div>
            </div>
          </aside>

          {/* Products */}
          <main className="flex-1 min-w-0">
            {isLoading ? (
              <LoadingSpinner />
            ) : !data?.content?.length ? (
              <EmptyState title="No products found" description="Try adjusting your filters" />
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                  {data.content.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>
                <Pagination page={data.page} totalPages={data.totalPages} onPageChange={setPage} />
              </>
            )}
          </main>
        </div>
      </div>
    </>
  );
}
