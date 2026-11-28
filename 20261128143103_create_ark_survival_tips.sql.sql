/*
# Create ARK Survival Tips posts

1. New Table
- `survival_tips`
- `id`: unique post identifier.
- `title`: tip headline.
- `content`: full blog-style tip content.
- `image`: optional image URL or uploaded data URL.
- `sort_order`: admin-controlled display order.
- `created_at` and `updated_at`: timestamps.

2. Security
- Enable RLS on `survival_tips`.
- Grant SELECT, INSERT, UPDATE, and DELETE to anon and authenticated.
- Add four separate public CRUD policies because this is a shared, no-sign-in shop and admin mode uses the existing password-gated interface.

3. Important Notes
- Posts are separate from creature listings so editing tips does not affect orders or catalog data.
- Empty posts are allowed at the database boundary, while the admin form requires a title before saving.
*/

CREATE TABLE IF NOT EXISTS survival_tips (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  content text NOT NULL DEFAULT '',
  image text,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE survival_tips ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON survival_tips TO anon, authenticated;

DROP POLICY IF EXISTS "public_select_survival_tips" ON survival_tips;
CREATE POLICY "public_select_survival_tips"
ON survival_tips FOR SELECT
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "public_insert_survival_tips" ON survival_tips;
CREATE POLICY "public_insert_survival_tips"
ON survival_tips FOR INSERT
TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "public_update_survival_tips" ON survival_tips;
CREATE POLICY "public_update_survival_tips"
ON survival_tips FOR UPDATE
TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "public_delete_survival_tips" ON survival_tips;
CREATE POLICY "public_delete_survival_tips"
ON survival_tips FOR DELETE
TO anon, authenticated USING (true);

CREATE INDEX IF NOT EXISTS survival_tips_sort_order_idx ON survival_tips(sort_order);
