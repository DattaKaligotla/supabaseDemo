-- Create demo tables for seed test row functionality

-- Users table
CREATE TABLE IF NOT EXISTS public.users (
  id BIGSERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  role TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Organizations table
CREATE TABLE IF NOT EXISTS public.organizations (
  id BIGSERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  owner_id BIGINT REFERENCES public.users(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Products table
CREATE TABLE IF NOT EXISTS public.products (
  id BIGSERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  price NUMERIC(10, 2) NOT NULL DEFAULT 0,
  stock INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Orders table
CREATE TABLE IF NOT EXISTS public.orders (
  id BIGSERIAL PRIMARY KEY,
  user_id BIGINT REFERENCES public.users(id),
  product_id BIGINT REFERENCES public.products(id),
  quantity INTEGER NOT NULL DEFAULT 1,
  total_amount NUMERIC(10, 2) NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Add indexes for better performance
CREATE INDEX IF NOT EXISTS idx_users_email ON public.users(email);
CREATE INDEX IF NOT EXISTS idx_organizations_owner_id ON public.organizations(owner_id);
CREATE INDEX IF NOT EXISTS idx_orders_user_id ON public.orders(user_id);
CREATE INDEX IF NOT EXISTS idx_orders_product_id ON public.orders(product_id);

-- Grant permissions
GRANT ALL ON public.users TO postgres;
GRANT ALL ON public.organizations TO postgres;
GRANT ALL ON public.products TO postgres;
GRANT ALL ON public.orders TO postgres;

-- Grant sequence permissions
GRANT USAGE, SELECT ON SEQUENCE public.users_id_seq TO postgres;
GRANT USAGE, SELECT ON SEQUENCE public.organizations_id_seq TO postgres;
GRANT USAGE, SELECT ON SEQUENCE public.products_id_seq TO postgres;
GRANT USAGE, SELECT ON SEQUENCE public.orders_id_seq TO postgres;

-- Add RLS policies (disabled by default for demo purposes)
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;

-- Create policies for authenticated users
CREATE POLICY "Enable all for authenticated users" ON public.users
  FOR ALL TO authenticated USING (true) WITH CHECK (true);

CREATE POLICY "Enable all for authenticated users" ON public.organizations
  FOR ALL TO authenticated USING (true) WITH CHECK (true);

CREATE POLICY "Enable all for authenticated users" ON public.products
  FOR ALL TO authenticated USING (true) WITH CHECK (true);

CREATE POLICY "Enable all for authenticated users" ON public.orders
  FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- Create policies for service role (for API access)
CREATE POLICY "Enable all for service role" ON public.users
  FOR ALL TO service_role USING (true) WITH CHECK (true);

CREATE POLICY "Enable all for service role" ON public.organizations
  FOR ALL TO service_role USING (true) WITH CHECK (true);

CREATE POLICY "Enable all for service role" ON public.products
  FOR ALL TO service_role USING (true) WITH CHECK (true);

CREATE POLICY "Enable all for service role" ON public.orders
  FOR ALL TO service_role USING (true) WITH CHECK (true);
