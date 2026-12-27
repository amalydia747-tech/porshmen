-- =====================================================================
-- PORSHMENS PERFUME — Ensure Authenticated Admin Can Delete Orders & Customers
-- Run once in Supabase SQL Editor if deleting orders or customers ever reports
-- "Database blocked deleting from porshmens_orders / porshmens_customers".
-- =====================================================================

alter table if exists public.porshmens_orders enable row level security;
alter table if exists public.porshmens_customers enable row level security;

drop policy if exists "Admin delete orders" on public.porshmens_orders;
create policy "Admin delete orders"
  on public.porshmens_orders
  for delete
  to authenticated
  using (auth.role() = 'authenticated');

drop policy if exists "Admin delete customers" on public.porshmens_customers;
create policy "Admin delete customers"
  on public.porshmens_customers
  for delete
  to authenticated
  using (auth.role() = 'authenticated');
