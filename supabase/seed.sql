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

-- Seed demo tables for Faraday SeedTestRowPanel
insert into public.users (name, email, role)
values
  ('Alice Johnson', 'alice@example.com', 'admin'),
  ('Bob Smith', 'bob@example.com', 'user'),
  ('Charlie Brown', 'charlie@example.com', 'user');

insert into public.organizations (name, description, owner_id)
values
  ('Acme Corp', 'Leading technology company', 1),
  ('TechStart', 'Innovative startup', 2);

insert into public.products (name, description, price, stock)
values
  ('Widget Pro', 'Premium widget for professionals', 99.99, 50),
  ('Gadget Plus', 'Enhanced gadget with extra features', 149.99, 30),
  ('Tool Kit', 'Complete toolkit for developers', 49.99, 100);

insert into public.orders (user_id, product_id, quantity, total_amount)
values
  (1, 1, 2, 199.98),
  (2, 2, 1, 149.99),
  (3, 3, 3, 149.97);
