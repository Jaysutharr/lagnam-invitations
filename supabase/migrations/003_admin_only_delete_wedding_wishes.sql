-- ============================================================================
-- Migration: 003_admin_only_delete_wedding_wishes.sql
-- Purpose:   Ensures strict admin-only DELETE enforcement on public.wedding_wishes
--            while preserving public read-only SELECT ('pending', 'approved')
--            and guest INSERT ('pending') permissions.
-- ============================================================================

-- Guarantee Row Level Security remains enabled
ALTER TABLE public.wedding_wishes ENABLE ROW LEVEL SECURITY;

-- Explicitly ensure anonymous/public roles CANNOT update or delete wishes
REVOKE UPDATE, DELETE ON TABLE public.wedding_wishes FROM PUBLIC, anon;

-- Ensure authenticated users have the DELETE table privilege (filtered strictly by RLS)
GRANT DELETE ON TABLE public.wedding_wishes TO authenticated;

-- Enforce admin-only deletion via server-controlled app_metadata.role = 'admin'
DROP POLICY IF EXISTS "Admins can delete wedding wishes" ON public.wedding_wishes;
CREATE POLICY "Admins can delete wedding wishes"
  ON public.wedding_wishes
  FOR DELETE
  TO authenticated
  USING ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
