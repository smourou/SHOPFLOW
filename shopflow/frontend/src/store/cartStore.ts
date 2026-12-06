import { create } from 'zustand';
import api from '@/lib/api';

interface CartState {
  itemCount: number;
  fetchCartCount: () => Promise<void>;
  incrementCount: () => void;
}

export const useCartStore = create<CartState>((set) => ({
  itemCount: 0,

  fetchCartCount: async () => {
    try {
      const { data } = await api.get('/api/cart');
      set({ itemCount: data.data.itemCount });
    } catch {
      set({ itemCount: 0 });
    }
  },

  incrementCount: () => set((state) => ({ itemCount: state.itemCount + 1 })),
}));
