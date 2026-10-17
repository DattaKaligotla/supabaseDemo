-- Create test tables for seed data tool

-- Users table
create table if not exists public.users (
  id bigint primary key generated always as identity,
  email text not null unique,
  name text not null,
  role text not null check (role in ('user', 'admin', 'moderator')),
  created_at timestamptz default now() not null
);

-- Organizations table
create table if not exists public.organizations (
  id bigint primary key generated always as identity,
  name text not null,
  domain text not null unique,
  plan text not null check (plan in ('free', 'pro', 'enterprise')),
  created_at timestamptz default now() not null
);

-- Products table
create table if not exists public.products (
  id bigint primary key generated always as identity,
  name text not null,
  sku text not null unique,
  price numeric(10, 2) not null check (price >= 0),
  stock integer not null check (stock >= 0),
  created_at timestamptz default now() not null
);

-- Orders table
create table if not exists public.orders (
  id bigint primary key generated always as identity,
  user_id bigint references public.users(id) on delete cascade,
  product_id bigint references public.products(id) on delete cascade,
  quantity integer not null check (quantity > 0),
  status text not null check (status in ('pending', 'processing', 'shipped', 'delivered', 'cancelled')),
  total numeric(10, 2) not null check (total >= 0),
  created_at timestamptz default now() not null
);

-- Enable RLS on all tables
alter table public.users enable row level security;
alter table public.organizations enable row level security;
alter table public.products enable row level security;
alter table public.orders enable row level security;

-- Create policies to allow all operations (for demo purposes)
create policy "Allow all operations on users" on public.users for all using (true) with check (true);
create policy "Allow all operations on organizations" on public.organizations for all using (true) with check (true);
create policy "Allow all operations on products" on public.products for all using (true) with check (true);
create policy "Allow all operations on orders" on public.orders for all using (true) with check (true);
