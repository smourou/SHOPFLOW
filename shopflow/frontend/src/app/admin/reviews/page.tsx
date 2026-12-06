'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import Navbar from '@/components/Navbar';
import LoadingSpinner from '@/components/LoadingSpinner';
import EmptyState from '@/components/EmptyState';
import { Star, CheckCircle } from 'lucide-react';
import api from '@/lib/api';
import { Review, PageResponse } from '@/types';

export default function AdminReviewsPage() {
  const [page, setPage] = useState(0);
  const queryClient = useQueryClient();

  // On récupère les avis non approuvés via l'endpoint produit — ici on liste tous les avis
  // En pratique on ajouterait GET /api/reviews?approved=false côté backend
  // Pour la démo on utilise les avis du produit 1
  const { data, isLoading } = useQuery({
    queryKey: ['pending-reviews', page],
    queryFn: async () => {
      // Récupère les avis de tous les produits (simplification démo)
      const { data } = await api.get<{ data: PageResponse<Review> }>(`/api/reviews/product/1?page=${page}&size=20`);
      return data.data;
    },
  });

  const approveMutation = useMutation({
    mutationFn: (id: number) => api.put(`/api/reviews/${id}/approve`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['pending-reviews'] }),
  });

  return (
    <>
      <Navbar />
      <div className="max-w-5xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Review Moderation</h1>

        {isLoading ? (
          <LoadingSpinner />
        ) : !data?.content?.length ? (
          <EmptyState title="No reviews to moderate" description="All reviews have been processed" />
        ) : (
          <div className="space-y-4">
            {data.content.map((review) => (
              <div key={review.id} className="card">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <span className="font-medium">{review.customerName}</span>
                      <span className="text-sm text-gray-500">on</span>
                      <span className="font-medium text-blue-600">{review.productName}</span>
                      <span className={`badge ${review.approved ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                        {review.approved ? 'Approved' : 'Pending'}
                      </span>
                    </div>
                    <div className="flex mb-2">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star key={s} size={14}
                          className={s <= review.rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'} />
                      ))}
                    </div>
                    {review.comment && <p className="text-gray-600 text-sm">{review.comment}</p>}
                    <p className="text-xs text-gray-400 mt-2">
                      {new Date(review.createdAt).toLocaleDateString('fr-FR', {
                        year: 'numeric', month: 'long', day: 'numeric'
                      })}
                    </p>
                  </div>
                  {!review.approved && (
                    <button
                      onClick={() => approveMutation.mutate(review.id)}
                      disabled={approveMutation.isPending}
                      className="flex items-center gap-2 bg-green-50 text-green-700 px-4 py-2 rounded-lg hover:bg-green-100 transition-colors text-sm font-medium ml-4"
                    >
                      <CheckCircle size={16} />
                      Approve
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
