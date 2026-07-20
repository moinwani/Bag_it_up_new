-- ============================================================
-- Stock integrity functions — run ONCE in the Supabase SQL Editor
-- (Dashboard → SQL Editor → New query → paste → Run)
--
-- claim_order_stock: atomically decrements stock for every item in
-- an order. The WHERE stock >= qty guard means two simultaneous
-- orders can never oversell the last bag: the second UPDATE matches
-- zero rows, the function raises, and the WHOLE call rolls back
-- (no partial decrements). The API turns that error into a
-- friendly "just sold out" message.
--
-- restore_order_stock: adds stock back when an order is cancelled.
--
-- Both are callable ONLY by the server (service role) — public
-- roles are revoked so nobody can drain stock via the anon key.
-- Idempotent — safe to re-run.
-- ============================================================

CREATE OR REPLACE FUNCTION claim_order_stock(p_items JSONB)
RETURNS void AS $$
DECLARE
  item JSONB;
  updated_rows INTEGER;
BEGIN
  FOR item IN SELECT * FROM jsonb_array_elements(p_items) LOOP
    UPDATE products
      SET stock = stock - (item->>'qty')::int
      WHERE id = (item->>'id')::uuid
        AND stock >= (item->>'qty')::int;
    GET DIAGNOSTICS updated_rows = ROW_COUNT;
    IF updated_rows = 0 THEN
      RAISE EXCEPTION 'OUT_OF_STOCK:%', item->>'id';
    END IF;
  END LOOP;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

CREATE OR REPLACE FUNCTION restore_order_stock(p_items JSONB)
RETURNS void AS $$
DECLARE
  item JSONB;
BEGIN
  FOR item IN SELECT * FROM jsonb_array_elements(p_items) LOOP
    UPDATE products
      SET stock = stock + (item->>'qty')::int
      WHERE id = (item->>'id')::uuid;
  END LOOP;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Server-only: revoke from public roles, grant to the service role.
REVOKE ALL ON FUNCTION claim_order_stock(JSONB) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION restore_order_stock(JSONB) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION claim_order_stock(JSONB) TO service_role;
GRANT EXECUTE ON FUNCTION restore_order_stock(JSONB) TO service_role;

-- Self-check: should say both functions exist.
SELECT proname FROM pg_proc WHERE proname IN ('claim_order_stock', 'restore_order_stock');
