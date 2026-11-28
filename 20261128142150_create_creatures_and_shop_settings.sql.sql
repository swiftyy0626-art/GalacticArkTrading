/*
# Create creatures and shop_settings tables for Galactic Republic ARK shop

1. New Tables
- `creatures`: stores each creature listing (name, category, level, gender,
  mutations, price in shop points, image url/data-url, up to 4 custom stats,
  notes, sort order).
- `shop_settings`: single-row key/value table for site-wide settings such as
  the background image url and the admin password hash placeholder. Keeps
  admin-editable site config in the database so changes persist across reloads.

2. Security
- Enable RLS on both tables.
- Grant CRUD to `anon` + `authenticated` so the no-auth public storefront can
  read creatures/settings and the admin (still using anon key, gated by a
  client password) can write. This is a single-tenant public catalog app with
  no sign-in screen, so public read/write is intentional.
- Four separate policies per table (SELECT/INSERT/UPDATE/DELETE), all
  `USING (true)` / `WITH CHECK (true)` because the catalog is intentionally
  shared/public.

3. Important Notes
- No user_id / auth.users linkage: this is a single-tenant public catalog.
- `stats` is a jsonb column holding up to 4 custom stat objects
  {label, value} so the admin can define HP, Melee, Weight, Stamina, etc.
- `image` holds either a remote URL or a base64 data-url from admin upload.
- `shop_settings` uses a text primary key (`key`) so settings are named and
  upsertable by key.
*/

CREATE TABLE IF NOT EXISTS creatures (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  category text NOT NULL DEFAULT 'Utility',
  level integer,
  gender text,
  mutations text,
  price integer NOT NULL DEFAULT 0,
  image text,
  stats jsonb NOT NULL DEFAULT '[]'::jsonb,
  notes text,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE creatures ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON creatures TO anon, authenticated;

DROP POLICY IF EXISTS "public_select_creatures" ON creatures;
CREATE POLICY "public_select_creatures"
ON creatures FOR SELECT
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "public_insert_creatures" ON creatures;
CREATE POLICY "public_insert_creatures"
ON creatures FOR INSERT
TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "public_update_creatures" ON creatures;
CREATE POLICY "public_update_creatures"
ON creatures FOR UPDATE
TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "public_delete_creatures" ON creatures;
CREATE POLICY "public_delete_creatures"
ON creatures FOR DELETE
TO anon, authenticated USING (true);


CREATE TABLE IF NOT EXISTS shop_settings (
  key text PRIMARY KEY,
  value text,
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE shop_settings ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON shop_settings TO anon, authenticated;

DROP POLICY IF EXISTS "public_select_shop_settings" ON shop_settings;
CREATE POLICY "public_select_shop_settings"
ON shop_settings FOR SELECT
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "public_insert_shop_settings" ON shop_settings;
CREATE POLICY "public_insert_shop_settings"
ON shop_settings FOR INSERT
TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "public_update_shop_settings" ON shop_settings;
CREATE POLICY "public_update_shop_settings"
ON shop_settings FOR UPDATE
TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "public_delete_shop_settings" ON shop_settings;
CREATE POLICY "public_delete_shop_settings"
ON shop_settings FOR DELETE
TO anon, authenticated USING (true);

CREATE INDEX IF NOT EXISTS creatures_category_idx ON creatures(category);
CREATE INDEX IF NOT EXISTS creatures_sort_order_idx ON creatures(sort_order);
