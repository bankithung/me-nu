import { supabase } from './supabase';
import { Category, CategoryInsert, CategoryUpdate } from '@app-types/index';

export const listCategories = async (restaurantId: string): Promise<Category[]> => {
  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .eq('restaurant_id', restaurantId)
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: true });
  if (error) throw error;
  return (data ?? []) as Category[];
};

export const createCategory = async (payload: CategoryInsert): Promise<Category> => {
  const { data, error } = await supabase
    .from('categories')
    .insert(payload)
    .select()
    .single();
  if (error) throw error;
  return data as Category;
};

export const updateCategory = async (
  id: string,
  patch: CategoryUpdate,
): Promise<Category> => {
  const { data, error } = await supabase
    .from('categories')
    .update(patch)
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return data as Category;
};

export const deleteCategory = async (id: string): Promise<void> => {
  const { error } = await supabase.from('categories').delete().eq('id', id);
  if (error) throw error;
};
