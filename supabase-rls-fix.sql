-- ============================================================
-- RLS policy fix — run this ONCE in the Supabase SQL Editor
-- (Dashboard → SQL Editor → New query → paste → Run)
--
-- Why: the original admin policies did
--   auth.uid() IN (SELECT id FROM auth.users WHERE ...)
-- but the anon/authenticated Postgres roles cannot SELECT from
-- auth.users, so every query touching those policies fails with
-- "permission denied for table users". That breaks PUBLIC product
-- reads too — which is why the storefront fell back to the fake
-- demo products and product pages 404'd.
--
-- Also: the banners write policy allowed ANY logged-in user
-- (auth.role() = 'authenticated') to write banners directly with
-- the public anon key. Now admin-only.
--
-- The replacement checks the role claim inside the caller's JWT,
-- which needs no table access. Idempotent — safe to re-run.
-- ============================================================

-- Products
DROP POLICY IF EXISTS "Admin all products" ON products;
CREATE POLICY "Admin all products" ON products
  FOR ALL USING ((auth.jwt() -> 'user_metadata' ->> 'role') = 'admin');

-- Categories
DROP POLICY IF EXISTS "Admin all categories" ON categories;
CREATE POLICY "Admin all categories" ON categories
  FOR ALL USING ((auth.jwt() -> 'user_metadata' ->> 'role') = 'admin');

-- Orders
DROP POLICY IF EXISTS "Admin all orders" ON orders;
CREATE POLICY "Admin all orders" ON orders
  FOR ALL USING ((auth.jwt() -> 'user_metadata' ->> 'role') = 'admin');

-- Banners (was: any authenticated user could write)
DROP POLICY IF EXISTS "Admin all banners" ON banners;
CREATE POLICY "Admin all banners" ON banners
  FOR ALL USING ((auth.jwt() -> 'user_metadata' ->> 'role') = 'admin');

-- Quick self-check: this should return your active products without error.
-- Run it as well; if it errors, the policies above did not apply.
SELECT id, name, slug FROM products WHERE is_active = true LIMIT 5;
