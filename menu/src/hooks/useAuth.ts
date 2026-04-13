import { useEffect } from 'react';
import {
  getCurrentRestaurant,
  getSession,
  onAuthStateChange,
} from '@services/auth';
import { useAuthStore } from '@stores/useAuthStore';

export const useAuthBootstrap = () => {
  const setSession = useAuthStore(s => s.setSession);
  const setRestaurant = useAuthStore(s => s.setRestaurant);
  const setInitialized = useAuthStore(s => s.setInitialized);

  useEffect(() => {
    let cancelled = false;

    const bootstrap = async () => {
      try {
        const session = await getSession();
        if (cancelled) return;
        setSession(session);
        if (session?.user.id) {
          const restaurant = await getCurrentRestaurant(session.user.id);
          if (!cancelled) setRestaurant(restaurant);
        }
      } finally {
        if (!cancelled) setInitialized(true);
      }
    };

    bootstrap();

    const unsubscribe = onAuthStateChange(async session => {
      setSession(session);
      if (session?.user.id) {
        try {
          const restaurant = await getCurrentRestaurant(session.user.id);
          setRestaurant(restaurant);
        } catch {
          setRestaurant(null);
        }
      } else {
        setRestaurant(null);
      }
    });

    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, [setSession, setRestaurant, setInitialized]);
};
