import { supabase } from './supabase';
import { Table, TableInsert, TableUpdate } from '@app-types/index';

export const listTables = async (restaurantId: string): Promise<Table[]> => {
  const { data, error } = await supabase
    .from('tables')
    .select('*')
    .eq('restaurant_id', restaurantId)
    .order('created_at', { ascending: true });
  if (error) throw error;
  return (data ?? []) as Table[];
};

export const getTable = async (id: string): Promise<Table | null> => {
  const { data, error } = await supabase
    .from('tables')
    .select('*')
    .eq('id', id)
    .maybeSingle();
  if (error) throw error;
  return data as Table | null;
};

export const createTable = async (payload: TableInsert): Promise<Table> => {
  const { data, error } = await supabase
    .from('tables')
    .insert(payload)
    .select()
    .single();
  if (error) throw error;
  return data as Table;
};

export const updateTable = async (
  id: string,
  patch: TableUpdate,
): Promise<Table> => {
  const { data, error } = await supabase
    .from('tables')
    .update(patch)
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return data as Table;
};

export const deleteTable = async (id: string): Promise<void> => {
  const { error } = await supabase.from('tables').delete().eq('id', id);
  if (error) throw error;
};
