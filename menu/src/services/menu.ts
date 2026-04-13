import { supabase } from './supabase';
import { MenuItem, MenuItemInsert, MenuItemUpdate } from '@app-types/index';

export const listMenuItems = async (restaurantId: string): Promise<MenuItem[]> => {
  const { data, error } = await supabase
    .from('menu_items')
    .select('*, category:categories(*)')
    .eq('restaurant_id', restaurantId)
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []) as MenuItem[];
};

export const getMenuItem = async (id: string): Promise<MenuItem | null> => {
  const { data, error } = await supabase
    .from('menu_items')
    .select('*')
    .eq('id', id)
    .maybeSingle();
  if (error) throw error;
  return data as MenuItem | null;
};

export const createMenuItem = async (payload: MenuItemInsert): Promise<MenuItem> => {
  const { data, error } = await supabase
    .from('menu_items')
    .insert(payload)
    .select()
    .single();
  if (error) throw error;
  return data as MenuItem;
};

export const updateMenuItem = async (
  id: string,
  patch: MenuItemUpdate,
): Promise<MenuItem> => {
  const { data, error } = await supabase
    .from('menu_items')
    .update(patch)
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return data as MenuItem;
};

export const deleteMenuItem = async (id: string): Promise<void> => {
  const { error } = await supabase.from('menu_items').delete().eq('id', id);
  if (error) throw error;
};

export const toggleMenuItemAvailable = async (
  id: string,
  available: boolean,
): Promise<MenuItem> => updateMenuItem(id, { available });
