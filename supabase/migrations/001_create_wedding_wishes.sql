-- ============================================================================
-- Migration: 001_create_wedding_wishes.sql
-- Purpose:   Creates the wedding_wishes table with constraints, indexes,
--            and strict Row Level Security (RLS) policies for Purvita & Akshat's
--            wedding website.
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS public.wedding_wishes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  guest_name TEXT NOT NULL,
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),

  CONSTRAINT wedding_wishes_guest_name_length
    CHECK (char_length(btrim(guest_name)) BETWEEN 1 AND 80),
  CONSTRAINT wedding_wishes_message_length
    CHECK (char_length(btrim(message)) BETWEEN 1 AND 500),
  CONSTRAINT wedding_wishes_status_valid
    CHECK (status IN ('pending', 'approved', 'rejected'))
);

-- Indexes for admin moderation queue and chronological feeds
CREATE INDEX IF NOT EXISTS idx_wedding_wishes_status_created_at
  ON public.wedding_wishes (status, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_wedding_wishes_created_at_desc
  ON public.wedding_wishes (created_at DESC);

-- Enable Row Level Security (RLS)
ALTER TABLE public.wedding_wishes ENABLE ROW LEVEL SECURITY;

-- Reset broad default grants and apply least-privilege table grants
REVOKE ALL ON TABLE public.wedding_wishes FROM PUBLIC;
REVOKE ALL ON TABLE public.wedding_wishes FROM anon;
REVOKE ALL ON TABLE public.wedding_wishes FROM authenticated;

GRANT INSERT (guest_name, message, status) ON TABLE public.wedding_wishes TO anon, authenticated;
GRANT SELECT, UPDATE, DELETE ON TABLE public.wedding_wishes TO authenticated;

-- Public guests may ONLY insert new wishes forced into 'pending' moderation status
DROP POLICY IF EXISTS "Allow public guests to insert pending wishes" ON public.wedding_wishes;
CREATE POLICY "Allow public guests to insert pending wishes"
  ON public.wedding_wishes
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    status = 'pending'
    AND char_length(btrim(guest_name)) BETWEEN 1 AND 80
    AND char_length(btrim(message)) BETWEEN 1 AND 500
  );

-- Only authenticated users with app_metadata.role = 'admin' may read/update/delete wishes
DROP POLICY IF EXISTS "Admins can view all wedding wishes" ON public.wedding_wishes;
CREATE POLICY "Admins can view all wedding wishes"
  ON public.wedding_wishes
  FOR SELECT
  TO authenticated
  USING ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

DROP POLICY IF EXISTS "Admins can update wedding wishes" ON public.wedding_wishes;
CREATE POLICY "Admins can update wedding wishes"
  ON public.wedding_wishes
  FOR UPDATE
  TO authenticated
  USING ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  WITH CHECK ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

DROP POLICY IF EXISTS "Admins can delete wedding wishes" ON public.wedding_wishes;
CREATE POLICY "Admins can delete wedding wishes"
  ON public.wedding_wishes
  FOR DELETE
  TO authenticated
  USING ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

