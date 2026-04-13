import { Session } from '@supabase/supabase-js';
import { create } from 'zustand';
import { Restaurant } from '@app-types/index';

interface AuthState {
  session: Session | null;
  restaurant: Restaurant | null;
  isInitialized: boolean;
  setSession: (session: Session | null) => void;
  setRestaurant: (restaurant: Restaurant | null) => void;
  setInitialized: (v: boolean) => void;
  reset: () => void;
}

export const useAuthStore = create<AuthState>(set => ({
  session: null,
  restaurant: null,
  isInitialized: false,
  setSession: session => set({ session }),
  setRestaurant: restaurant => set({ restaurant }),
  setInitialized: v => set({ isInitialized: v }),
  reset: () => set({ session: null, restaurant: null }),
}));

export const selectIsAuthenticated = (s: AuthState) => !!s.session;
export const selectUserId = (s: AuthState) => s.session?.user.id ?? null;
export const selectRestaurantId = (s: AuthState) => s.restaurant?.id ?? null;
