-- Create demo tables for seed test row functionality

-- Users table
create table if not exists public.users (
  id bigserial primary key,
  name text not null,
  email text not null unique,
  role text,
  created_at timestamp with time zone default now()
);

-- Organizations table
create table if not exists public.organizations (
  id bigserial primary key,
  name text not null,
  slug text not null unique,
  description text,
  created_at timestamp with time zone default now()
);

-- Products table
create table if not exists public.products (
  id bigserial primary key,
  name text not null,
  price numeric(10, 2) not null check (price > 0),
  description text,
  sku text,
  created_at timestamp with time zone default now()
);

-- Orders table
create table if not exists public.orders (
  id bigserial primary key,
  user_id bigint not null references public.users(id) on delete cascade,
  product_id bigint not null references public.products(id) on delete cascade,
  quantity integer not null check (quantity > 0),
  status text default 'pending',
  created_at timestamp with time zone default now()
);

-- Add RLS policies (optional, but good practice)
alter table public.users enable row level security;
alter table public.organizations enable row level security;
alter table public.products enable row level security;
alter table public.orders enable row level security;

-- Allow service role to access all data
create policy "Service role has full access to users"
  on public.users
  for all
  using (auth.role() = 'service_role');

create policy "Service role has full access to organizations"
  on public.organizations
  for all
  using (auth.role() = 'service_role');

create policy "Service role has full access to products"
  on public.products
  for all
  using (auth.role() = 'service_role');

create policy "Service role has full access to orders"
  on public.orders
  for all
  using (auth.role() = 'service_role');
