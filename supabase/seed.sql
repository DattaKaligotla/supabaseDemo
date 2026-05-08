insert into meetups
  (title, country, launch_week, start_at, is_published)
values
  ('New York', 'USA', 'lw12', now(), true),
  ('London', 'UK', 'lw12', now(), true),
  ('Singapore', 'Singapore', 'lw12', now(), true);

insert into public.launch_weeks (id) values ('lw14');

-- Insert mock error codes for testing
insert into content.error (code, service, http_status_code, message)
values
  (
    'test_code',
    (select id from content.service where name = 'AUTH'),
    500,
    'This is a test error message'
  ),
  ('test_code2', (select id from content.service where name = 'AUTH'), 429, 'Too many requests'),
  (
    'test_code3',
    (select id from content.service where name = 'REALTIME'),
    500,
    'A realtime error message'
  );

-- Seed data for demo tables
-- Insert sample users
insert into public.users (name, email, role)
values
  ('John Doe', 'john.doe@example.com', 'admin'),
  ('Jane Smith', 'jane.smith@example.com', 'user'),
  ('Bob Johnson', 'bob.johnson@example.com', 'user');

-- Insert sample organizations
insert into public.organizations (name, description, owner_id)
values
  ('Acme Corp', 'Leading provider of innovative solutions', 1),
  ('Tech Startup', 'Cutting-edge technology company', 2);

-- Insert sample products
insert into public.products (name, description, price, stock)
values
  ('Premium Widget', 'High-quality widget for professional use', 99.99, 50),
  ('Standard Widget', 'Reliable widget for everyday needs', 49.99, 100),
  ('Economy Widget', 'Budget-friendly widget option', 19.99, 200);

-- Insert sample orders
insert into public.orders (user_id, product_id, quantity, total_amount)
values
  (1, 1, 2, 199.98),
  (2, 2, 1, 49.99),
  (3, 3, 5, 99.95);
