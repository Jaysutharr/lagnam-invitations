-- ============================================================================
-- Migration: 002_public_read_wedding_wishes.sql
-- Purpose:   Grants read-only SELECT access to non-rejected ('pending' and
--            'approved') wedding wishes for public visitors opening admin.html
--            without authentication, while keeping INSERT restricted to
--            'pending' wishes and UPDATE/DELETE locked to admin JWTs only.
-- ============================================================================

-- Ensure anonymous and authenticated callers can read only the intended columns
-- (never grant UPDATE or DELETE to anon)
GRANT SELECT (id, guest_name, message, status, created_at)
  ON TABLE public.wedding_wishes TO anon, authenticated;

-- Replace any existing public read policy and allow reading non-rejected wishes only
DROP POLICY IF EXISTS "Allow public read of wedding wishes" ON public.wedding_wishes;
CREATE POLICY "Allow public read of wedding wishes"
  ON public.wedding_wishes
  FOR SELECT
  TO anon, authenticated
  USING (status IN ('pending', 'approved'));
