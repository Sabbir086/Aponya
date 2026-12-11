-- ============================================================================
-- APONYA Phase 1 — Migration 0004: Grant Anon Execute on Read-Only Role Helper
-- Required because public SELECT RLS policies (e.g. zones, help_requests,
-- community_needs, aid_programs) evaluate `OR public.current_user_role() = 'admin'`.
-- `current_user_role()` is STABLE read-only and returns NULL when auth.uid() is NULL.
-- All 8 mutation RPCs remain strictly restricted to `authenticated`.
-- ============================================================================

GRANT EXECUTE ON FUNCTION public.current_user_role() TO anon;
