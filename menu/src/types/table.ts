export interface Table {
  id: string;
  restaurant_id: string;
  table_number: string;
  qr_token: string;
  created_at: string;
}

export type TableInsert = Omit<Table, 'id' | 'qr_token' | 'created_at'>;
export type TableUpdate = Partial<Pick<Table, 'table_number'>>;
