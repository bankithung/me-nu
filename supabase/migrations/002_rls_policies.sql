-- Me-Nu: Row-Level Security policies
alter table restaurants enable row level security;
alter table categories  enable row level security;
alter table menu_items  enable row level security;
alter table tables      enable row level security;
alter table orders      enable row level security;
alter table order_items enable row level security;

-- Helper: true iff the given restaurant belongs to the current auth user
create or replace function public.is_owner(rid uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists(
    select 1 from restaurants
    where id = rid and owner_id = auth.uid()
  );
$$;

-- restaurants: owner full access, anyone may read (public menu needs restaurant name/logo)
drop policy if exists "owner_restaurants_all" on restaurants;
create policy "owner_restaurants_all" on restaurants
  for all
  using (auth.uid() = owner_id)
  with check (auth.uid() = owner_id);

drop policy if exists "public_read_restaurants" on restaurants;
create policy "public_read_restaurants" on restaurants
  for select using (true);

-- categories: owner full access, public read
drop policy if exists "owner_categories_all" on categories;
create policy "owner_categories_all" on categories
  for all using (public.is_owner(restaurant_id))
  with check (public.is_owner(restaurant_id));

drop policy if exists "public_read_categories" on categories;
create policy "public_read_categories" on categories
  for select using (true);

-- menu_items: owner full access, public reads only available items
drop policy if exists "owner_menu_items_all" on menu_items;
create policy "owner_menu_items_all" on menu_items
  for all using (public.is_owner(restaurant_id))
  with check (public.is_owner(restaurant_id));

drop policy if exists "public_read_menu_items" on menu_items;
create policy "public_read_menu_items" on menu_items
  for select using (available = true);

-- tables: owner full access, public can read (to resolve QR token → restaurant)
drop policy if exists "owner_tables_all" on tables;
create policy "owner_tables_all" on tables
  for all using (public.is_owner(restaurant_id))
  with check (public.is_owner(restaurant_id));

drop policy if exists "public_read_tables" on tables;
create policy "public_read_tables" on tables
  for select using (true);

-- orders: owner full access, public may only INSERT
drop policy if exists "owner_orders_all" on orders;
create policy "owner_orders_all" on orders
  for all using (public.is_owner(restaurant_id))
  with check (public.is_owner(restaurant_id));

drop policy if exists "public_insert_orders" on orders;
create policy "public_insert_orders" on orders
  for insert with check (true);

-- order_items: owner full access via parent order, public may only INSERT
drop policy if exists "owner_order_items_all" on order_items;
create policy "owner_order_items_all" on order_items
  for all using (
    exists (select 1 from orders o where o.id = order_id and public.is_owner(o.restaurant_id))
  )
  with check (
    exists (select 1 from orders o where o.id = order_id and public.is_owner(o.restaurant_id))
  );

drop policy if exists "public_insert_order_items" on order_items;
create policy "public_insert_order_items" on order_items
  for insert with check (true);
