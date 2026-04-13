-- Me-Nu: Restaurant management schema
create table if not exists restaurants (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  logo_url text,
  address text,
  phone text,
  created_at timestamptz default now()
);

create table if not exists categories (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references restaurants(id) on delete cascade,
  name text not null,
  sort_order int default 0,
  created_at timestamptz default now()
);

create table if not exists menu_items (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references restaurants(id) on delete cascade,
  category_id uuid references categories(id) on delete set null,
  name text not null,
  description text,
  price numeric(10,2) not null check (price >= 0),
  images text[] default '{}',
  available boolean default true,
  sort_order int default 0,
  created_at timestamptz default now()
);

create table if not exists tables (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references restaurants(id) on delete cascade,
  table_number text not null,
  qr_token uuid unique not null default gen_random_uuid(),
  created_at timestamptz default now(),
  unique (restaurant_id, table_number)
);

create table if not exists orders (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references restaurants(id) on delete cascade,
  table_id uuid not null references tables(id) on delete cascade,
  status text not null default 'pending'
    check (status in ('pending','preparing','served','paid','cancelled')),
  total numeric(10,2) not null default 0,
  customer_note text,
  created_at timestamptz default now()
);

create table if not exists order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders(id) on delete cascade,
  menu_item_id uuid not null references menu_items(id) on delete restrict,
  quantity int not null check (quantity > 0),
  item_note text,
  price_at_order numeric(10,2) not null
);

create index if not exists idx_orders_restaurant_created on orders (restaurant_id, created_at desc);
create index if not exists idx_orders_status on orders (status);
create index if not exists idx_menu_items_restaurant_category on menu_items (restaurant_id, category_id);
create index if not exists idx_tables_qr_token on tables (qr_token);
create index if not exists idx_categories_restaurant_sort on categories (restaurant_id, sort_order);
