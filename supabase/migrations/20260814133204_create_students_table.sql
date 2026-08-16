/*
# Create students table (single-tenant, no auth)

1. New Tables
- `students`
  - `id` (int8, primary key, auto-increment) — unique student identifier
  - `name` (text, not null) — student's full name
  - `course` (text, not null) — course/enrollment name
  - `year` (int4, not null) — academic year (1-6)
  - `created_at` (timestamptz, default now()) — record creation timestamp

2. Security
- Enable RLS on `students`.
- Allow anon + authenticated full CRUD because the data is intentionally
  shared/public (single-tenant app, no sign-in screen).

3. Notes
- This is a single-tenant app with no authentication, so all policies use
  `TO anon, authenticated` with `USING (true)` / `WITH CHECK (true)`.
*/

CREATE TABLE IF NOT EXISTS students (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name text NOT NULL,
  course text NOT NULL,
  year integer NOT NULL,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE students ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_students" ON students;
CREATE POLICY "anon_select_students" ON students FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_students" ON students;
CREATE POLICY "anon_insert_students" ON students FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_students" ON students;
CREATE POLICY "anon_update_students" ON students FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_students" ON students;
CREATE POLICY "anon_delete_students" ON students FOR DELETE
  TO anon, authenticated USING (true);
