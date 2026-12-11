-- ============================================================================
-- APONYA Phase 1 — Migration 0003: Least-Privilege Schema & Table Grants
-- Required when Supabase project defaults do not auto-grant public schema tables.
-- Row-Level Security (RLS) in 0002_rls_and_rpcs.sql remains the primary gate.
-- ============================================================================

GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;

-- Service role (used only in isolated server/test scripts)
GRANT ALL ON ALL TABLES IN SCHEMA public TO service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO service_role;
GRANT ALL ON ALL FUNCTIONS IN SCHEMA public TO service_role;

-- Anon (public read-only on public-safe tables, still filtered by RLS)
GRANT SELECT ON
  public.zones,
  public.profiles,
  public.volunteer_profiles,
  public.organization_profiles,
  public.help_requests,
  public.community_needs,
  public.community_need_pledges,
  public.aid_programs
TO anon;

-- Authenticated (least-privilege table grants, enforced by RLS)
GRANT SELECT, INSERT, UPDATE ON
  public.profiles,
  public.profile_contacts,
  public.volunteer_profiles,
  public.organization_profiles,
  public.help_requests,
  public.community_needs,
  public.aid_programs,
  public.notifications
TO authenticated;

GRANT SELECT, INSERT ON
  public.support_offers,
  public.community_need_pledges,
  public.program_applications,
  public.audit_logs
TO authenticated;

GRANT SELECT, UPDATE ON public.zones TO authenticated;

GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO authenticated;
