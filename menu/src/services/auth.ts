import { Session, User } from '@supabase/supabase-js';
import { supabase } from './supabase';
import { Restaurant } from '@app-types/index';

export interface SignUpParams {
  email: string;
  password: string;
  restaurantName: string;
  ownerName: string;
}

export const signIn = async (email: string, password: string): Promise<Session> => {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
  if (!data.session) throw new Error('Sign-in failed: no session returned');
  return data.session;
};

export const signUp = async (
  params: SignUpParams,
): Promise<{ user: User }> => {
  // The restaurant row is created server-side by the on_auth_user_created trigger,
  // which reads restaurant_name from raw_user_meta_data.
  const { data: authData, error: authError } = await supabase.auth.signUp({
    email: params.email,
    password: params.password,
    options: {
      data: {
        owner_name: params.ownerName,
        restaurant_name: params.restaurantName,
      },
    },
  });
  if (authError) throw authError;
  if (!authData.user) throw new Error('Sign-up failed: no user returned');
  return { user: authData.user };
};

export const signOut = async (): Promise<void> => {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
};

export const getSession = async (): Promise<Session | null> => {
  const { data, error } = await supabase.auth.getSession();
  if (error) throw error;
  return data.session;
};

export const resetPassword = async (email: string): Promise<void> => {
  const { error } = await supabase.auth.resetPasswordForEmail(email);
  if (error) throw error;
};

export const onAuthStateChange = (
  callback: (session: Session | null) => void,
) => {
  const { data } = supabase.auth.onAuthStateChange((_event, session) => {
    callback(session);
  });
  return () => data.subscription.unsubscribe();
};

export const getCurrentRestaurant = async (userId: string): Promise<Restaurant | null> => {
  const { data, error } = await supabase
    .from('restaurants')
    .select('*')
    .eq('owner_id', userId)
    .maybeSingle();
  if (error) throw error;
  return data as Restaurant | null;
};
