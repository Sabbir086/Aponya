-- ============================================================================
-- APONYA Phase 1 — Migration 0002: Hardened SECURITY DEFINER Functions,
-- Row-Level Security (RLS) Policies, and Atomic Transactional RPCs
-- ============================================================================

-- 1. Enable RLS on all tables
ALTER TABLE public.zones ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profile_contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.volunteer_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.organization_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.help_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.support_offers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.community_needs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.community_need_pledges ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.aid_programs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.program_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- 2. Hardened Helper Functions (SET search_path = '', fully qualified)
CREATE OR REPLACE FUNCTION public.current_user_role()
RETURNS public.user_role
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT role FROM public.profiles WHERE id = auth.uid();
$$;

REVOKE ALL ON FUNCTION public.current_user_role() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.current_user_role() TO authenticated;

CREATE OR REPLACE FUNCTION public.is_verified_responder()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid()
      AND role IN ('volunteer', 'organization')
      AND verification_status = 'verified'
  );
$$;

REVOKE ALL ON FUNCTION public.is_verified_responder() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_verified_responder() TO authenticated;

-- 3. RLS Policies

-- ZONES
CREATE POLICY "Zones readable by everyone when enabled or admin"
ON public.zones FOR SELECT
USING (is_enabled = true OR public.current_user_role() = 'admin');

CREATE POLICY "Zones updatable by admin only"
ON public.zones FOR UPDATE
TO authenticated
USING (public.current_user_role() = 'admin')
WITH CHECK (public.current_user_role() = 'admin');

-- PROFILES (Public-safe identity only)
CREATE POLICY "Profiles readable by authenticated or public safe"
ON public.profiles FOR SELECT
USING (true);

CREATE POLICY "Users insert own profile without privilege escalation"
ON public.profiles FOR INSERT
TO authenticated
WITH CHECK (
  id = auth.uid()
  AND role IN ('citizen', 'volunteer', 'organization')
  AND (
    (role = 'citizen' AND verification_status = 'active')
    OR (role IN ('volunteer', 'organization') AND verification_status = 'pending')
  )
);

CREATE POLICY "Users update own non-privileged profile fields"
ON public.profiles FOR UPDATE
TO authenticated
USING (id = auth.uid())
WITH CHECK (
  id = auth.uid()
  AND role = (SELECT p.role FROM public.profiles p WHERE p.id = auth.uid())
  AND verification_status = (SELECT p.verification_status FROM public.profiles p WHERE p.id = auth.uid())
);

CREATE POLICY "Admin updates any profile for verification"
ON public.profiles FOR UPDATE
TO authenticated
USING (public.current_user_role() = 'admin')
WITH CHECK (public.current_user_role() = 'admin');

-- PROFILE CONTACTS (Strictly isolated PII)
CREATE POLICY "Read contacts only on self, admin, or active match"
ON public.profile_contacts FOR SELECT
TO authenticated
USING (
  user_id = auth.uid()
  OR public.current_user_role() = 'admin'
  OR EXISTS (
    SELECT 1
    FROM public.support_offers so
    JOIN public.help_requests hr ON hr.id = so.request_id
    WHERE so.status IN ('accepted', 'in_progress')
      AND (
        (hr.requester_id = auth.uid() AND so.responder_id = public.profile_contacts.user_id)
        OR
        (so.responder_id = auth.uid() AND hr.requester_id = public.profile_contacts.user_id)
      )
  )
);

CREATE POLICY "Users insert own private contact"
ON public.profile_contacts FOR INSERT
TO authenticated
WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users update own private contact"
ON public.profile_contacts FOR UPDATE
TO authenticated
USING (user_id = auth.uid())
WITH CHECK (user_id = auth.uid());

-- VOLUNTEER PROFILES
CREATE POLICY "Volunteer profiles visible to self, verified, or admin"
ON public.volunteer_profiles FOR SELECT
USING (
  user_id = auth.uid()
  OR public.current_user_role() = 'admin'
  OR EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.id = public.volunteer_profiles.user_id
      AND p.verification_status = 'verified'
  )
);

CREATE POLICY "Volunteers manage own profile"
ON public.volunteer_profiles FOR INSERT
TO authenticated
WITH CHECK (user_id = auth.uid() AND public.current_user_role() = 'volunteer');

CREATE POLICY "Volunteers update own profile"
ON public.volunteer_profiles FOR UPDATE
TO authenticated
USING (user_id = auth.uid() AND public.current_user_role() = 'volunteer')
WITH CHECK (user_id = auth.uid() AND public.current_user_role() = 'volunteer');

-- ORGANIZATION PROFILES
CREATE POLICY "Organization profiles visible to self, verified, or admin"
ON public.organization_profiles FOR SELECT
USING (
  user_id = auth.uid()
  OR public.current_user_role() = 'admin'
  OR EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.id = public.organization_profiles.user_id
      AND p.verification_status = 'verified'
  )
);

CREATE POLICY "Organizations manage own profile"
ON public.organization_profiles FOR INSERT
TO authenticated
WITH CHECK (user_id = auth.uid() AND public.current_user_role() = 'organization');

CREATE POLICY "Organizations update own profile"
ON public.organization_profiles FOR UPDATE
TO authenticated
USING (user_id = auth.uid() AND public.current_user_role() = 'organization')
WITH CHECK (user_id = auth.uid() AND public.current_user_role() = 'organization');

-- HELP REQUESTS
CREATE POLICY "Help requests visible when published, owner, or admin"
ON public.help_requests FOR SELECT
USING (
  status IN ('approved', 'matched', 'in_progress', 'fulfilled')
  OR requester_id = auth.uid()
  OR public.current_user_role() = 'admin'
);

CREATE POLICY "Citizens create help requests as pending_review"
ON public.help_requests FOR INSERT
TO authenticated
WITH CHECK (
  requester_id = auth.uid()
  AND public.current_user_role() = 'citizen'
  AND status = 'pending_review'
);

CREATE POLICY "Citizens update own unapproved/open requests safely"
ON public.help_requests FOR UPDATE
TO authenticated
USING (
  requester_id = auth.uid()
  AND status IN ('pending_review', 'rejected', 'approved')
)
WITH CHECK (
  requester_id = auth.uid()
  AND status IN ('pending_review', 'closed')
);

CREATE POLICY "Admin moderates help requests"
ON public.help_requests FOR UPDATE
TO authenticated
USING (public.current_user_role() = 'admin')
WITH CHECK (public.current_user_role() = 'admin');

-- SUPPORT OFFERS (No direct UPDATE/DELETE for authenticated — RPCs only)
CREATE POLICY "Support offers visible to responder, request owner, or admin"
ON public.support_offers FOR SELECT
TO authenticated
USING (
  responder_id = auth.uid()
  OR public.current_user_role() = 'admin'
  OR EXISTS (
    SELECT 1 FROM public.help_requests hr
    WHERE hr.id = public.support_offers.request_id
      AND hr.requester_id = auth.uid()
  )
);

CREATE POLICY "Verified responders create pending offers on approved requests"
ON public.support_offers FOR INSERT
TO authenticated
WITH CHECK (
  responder_id = auth.uid()
  AND public.is_verified_responder() = true
  AND status = 'pending'
  AND EXISTS (
    SELECT 1 FROM public.help_requests hr
    WHERE hr.id = request_id
      AND hr.status = 'approved'
  )
);

-- COMMUNITY NEEDS
CREATE POLICY "Community needs visible when published, reporter, or admin"
ON public.community_needs FOR SELECT
USING (
  status IN ('published', 'addressed')
  OR reporter_id = auth.uid()
  OR public.current_user_role() = 'admin'
);

CREATE POLICY "Citizen or verified responder submits community need"
ON public.community_needs FOR INSERT
TO authenticated
WITH CHECK (
  reporter_id = auth.uid()
  AND status = 'pending_review'
  AND (
    public.current_user_role() IN ('citizen', 'admin')
    OR public.is_verified_responder() = true
  )
);

CREATE POLICY "Admin moderates community needs"
ON public.community_needs FOR UPDATE
TO authenticated
USING (public.current_user_role() = 'admin')
WITH CHECK (public.current_user_role() = 'admin');

-- COMMUNITY NEED PLEDGES
CREATE POLICY "Pledges visible when need published, responder, or admin"
ON public.community_need_pledges FOR SELECT
USING (
  responder_id = auth.uid()
  OR public.current_user_role() = 'admin'
  OR EXISTS (
    SELECT 1 FROM public.community_needs cn
    WHERE cn.id = need_id AND cn.status IN ('published', 'addressed')
  )
);

CREATE POLICY "Verified responders pledge to published community needs"
ON public.community_need_pledges FOR INSERT
TO authenticated
WITH CHECK (
  responder_id = auth.uid()
  AND public.is_verified_responder() = true
  AND EXISTS (
    SELECT 1 FROM public.community_needs cn
    WHERE cn.id = need_id AND cn.status = 'published'
  )
);

-- AID PROGRAMS
CREATE POLICY "Aid programs visible when active, owner org, or admin"
ON public.aid_programs FOR SELECT
USING (
  status = 'active'
  OR organization_id = auth.uid()
  OR public.current_user_role() = 'admin'
);

CREATE POLICY "Verified organizations create aid programs"
ON public.aid_programs FOR INSERT
TO authenticated
WITH CHECK (
  organization_id = auth.uid()
  AND public.current_user_role() = 'organization'
  AND public.is_verified_responder() = true
);

CREATE POLICY "Verified organizations update own aid programs"
ON public.aid_programs FOR UPDATE
TO authenticated
USING (
  organization_id = auth.uid()
  AND public.current_user_role() = 'organization'
  AND public.is_verified_responder() = true
)
WITH CHECK (
  organization_id = auth.uid()
  AND public.current_user_role() = 'organization'
);

CREATE POLICY "Admin moderates aid programs"
ON public.aid_programs FOR UPDATE
TO authenticated
USING (public.current_user_role() = 'admin')
WITH CHECK (public.current_user_role() = 'admin');

-- PROGRAM APPLICATIONS (Status transitions handled via RPCs)
CREATE POLICY "Applications visible to applicant, owning org, or admin"
ON public.program_applications FOR SELECT
TO authenticated
USING (
  applicant_id = auth.uid()
  OR public.current_user_role() = 'admin'
  OR EXISTS (
    SELECT 1 FROM public.aid_programs ap
    WHERE ap.id = program_id AND ap.organization_id = auth.uid()
  )
);

CREATE POLICY "Citizens apply to active aid programs"
ON public.program_applications FOR INSERT
TO authenticated
WITH CHECK (
  applicant_id = auth.uid()
  AND public.current_user_role() = 'citizen'
  AND status = 'pending'
  AND EXISTS (
    SELECT 1 FROM public.aid_programs ap
    WHERE ap.id = program_id AND ap.status = 'active'
  )
);

-- NOTIFICATIONS
CREATE POLICY "Users read own notifications"
ON public.notifications FOR SELECT
TO authenticated
USING (user_id = auth.uid());

CREATE POLICY "Users mark own notifications read"
ON public.notifications FOR UPDATE
TO authenticated
USING (user_id = auth.uid())
WITH CHECK (user_id = auth.uid());

-- AUDIT LOGS
CREATE POLICY "Audit logs readable by admin only"
ON public.audit_logs FOR SELECT
TO authenticated
USING (public.current_user_role() = 'admin');

CREATE POLICY "Admin inserts audit logs"
ON public.audit_logs FOR INSERT
TO authenticated
WITH CHECK (public.current_user_role() = 'admin' AND actor_id = auth.uid());

-- ============================================================================
-- 4. Atomic Transactional RPCs (All SECURITY DEFINER SET search_path = '')
-- ============================================================================

-- 4.1 Accept Support Offer (Locks help_requests FOR UPDATE)
CREATE OR REPLACE FUNCTION public.accept_support_offer(p_offer_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_offer public.support_offers%ROWTYPE;
  v_request public.help_requests%ROWTYPE;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  SELECT * INTO v_offer FROM public.support_offers WHERE id = p_offer_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Support offer not found';
  END IF;

  SELECT * INTO v_request FROM public.help_requests WHERE id = v_offer.request_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Help request not found';
  END IF;

  IF v_request.requester_id <> auth.uid() THEN
    RAISE EXCEPTION 'Only the request owner may accept an offer';
  END IF;

  IF v_request.status <> 'approved' THEN
    RAISE EXCEPTION 'Request must be in approved state to accept an offer';
  END IF;

  IF v_offer.status <> 'pending' THEN
    RAISE EXCEPTION 'Only pending offers can be accepted';
  END IF;

  UPDATE public.support_offers
  SET status = 'accepted', responded_at = now()
  WHERE id = p_offer_id;

  UPDATE public.support_offers
  SET status = 'declined', responded_at = now()
  WHERE request_id = v_request.id
    AND id <> p_offer_id
    AND status = 'pending';

  UPDATE public.help_requests
  SET status = 'matched', updated_at = now()
  WHERE id = v_request.id;
END;
$$;

REVOKE ALL ON FUNCTION public.accept_support_offer(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.accept_support_offer(uuid) TO authenticated;

-- 4.2 Decline Support Offer
CREATE OR REPLACE FUNCTION public.decline_support_offer(p_offer_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_offer public.support_offers%ROWTYPE;
  v_requester_id uuid;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  SELECT * INTO v_offer FROM public.support_offers WHERE id = p_offer_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Support offer not found';
  END IF;

  SELECT requester_id INTO v_requester_id FROM public.help_requests WHERE id = v_offer.request_id;
  IF v_requester_id <> auth.uid() THEN
    RAISE EXCEPTION 'Only the request owner may decline an offer';
  END IF;

  IF v_offer.status <> 'pending' THEN
    RAISE EXCEPTION 'Only pending offers can be declined';
  END IF;

  UPDATE public.support_offers
  SET status = 'declined', responded_at = now()
  WHERE id = p_offer_id;
END;
$$;

REVOKE ALL ON FUNCTION public.decline_support_offer(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.decline_support_offer(uuid) TO authenticated;

-- 4.3 Withdraw Support Offer (Responder)
CREATE OR REPLACE FUNCTION public.withdraw_support_offer(p_offer_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_offer public.support_offers%ROWTYPE;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  SELECT * INTO v_offer FROM public.support_offers WHERE id = p_offer_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Support offer not found';
  END IF;

  IF v_offer.responder_id <> auth.uid() THEN
    RAISE EXCEPTION 'Only the offer owner may withdraw it';
  END IF;

  IF v_offer.status <> 'pending' THEN
    RAISE EXCEPTION 'Only pending offers can be withdrawn';
  END IF;

  UPDATE public.support_offers
  SET status = 'withdrawn', responded_at = now()
  WHERE id = p_offer_id;
END;
$$;

REVOKE ALL ON FUNCTION public.withdraw_support_offer(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.withdraw_support_offer(uuid) TO authenticated;

-- 4.4 Start Offer Delivery (Matched Responder moves accepted -> in_progress)
CREATE OR REPLACE FUNCTION public.start_offer_delivery(p_offer_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_offer public.support_offers%ROWTYPE;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  SELECT * INTO v_offer FROM public.support_offers WHERE id = p_offer_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Support offer not found';
  END IF;

  IF v_offer.responder_id <> auth.uid() THEN
    RAISE EXCEPTION 'Only the matched responder may start delivery';
  END IF;

  IF v_offer.status <> 'accepted' THEN
    RAISE EXCEPTION 'Offer must be accepted before starting delivery';
  END IF;

  UPDATE public.support_offers
  SET status = 'in_progress'
  WHERE id = p_offer_id;

  UPDATE public.help_requests
  SET status = 'in_progress', updated_at = now()
  WHERE id = v_offer.request_id AND status = 'matched';
END;
$$;

REVOKE ALL ON FUNCTION public.start_offer_delivery(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.start_offer_delivery(uuid) TO authenticated;

-- 4.5 Mark Request Fulfilled (Citizen or Admin, only from in_progress)
CREATE OR REPLACE FUNCTION public.mark_request_fulfilled(p_request_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_request public.help_requests%ROWTYPE;
  v_role public.user_role;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  v_role := public.current_user_role();
  SELECT * INTO v_request FROM public.help_requests WHERE id = p_request_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Help request not found';
  END IF;

  IF v_request.requester_id <> auth.uid() AND v_role <> 'admin' THEN
    RAISE EXCEPTION 'Only the request owner or admin may mark fulfilled';
  END IF;

  IF v_request.status <> 'in_progress' THEN
    RAISE EXCEPTION 'Request must be in_progress before it can be marked fulfilled';
  END IF;

  UPDATE public.help_requests
  SET status = 'fulfilled', updated_at = now()
  WHERE id = p_request_id;

  UPDATE public.support_offers
  SET status = 'completed'
  WHERE request_id = p_request_id AND status = 'in_progress';
END;
$$;

REVOKE ALL ON FUNCTION public.mark_request_fulfilled(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.mark_request_fulfilled(uuid) TO authenticated;

-- 4.6 Cancel Accepted Offer (Restores request to approved & re-masks contacts)
CREATE OR REPLACE FUNCTION public.cancel_accepted_offer(p_offer_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_offer public.support_offers%ROWTYPE;
  v_request public.help_requests%ROWTYPE;
  v_role public.user_role;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  v_role := public.current_user_role();
  SELECT * INTO v_offer FROM public.support_offers WHERE id = p_offer_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Support offer not found';
  END IF;

  SELECT * INTO v_request FROM public.help_requests WHERE id = v_offer.request_id FOR UPDATE;

  IF v_offer.responder_id <> auth.uid() AND v_request.requester_id <> auth.uid() AND v_role <> 'admin' THEN
    RAISE EXCEPTION 'Unauthorized to cancel this offer';
  END IF;

  IF v_offer.status NOT IN ('accepted', 'in_progress') THEN
    RAISE EXCEPTION 'Only accepted or in_progress offers can be cancelled';
  END IF;

  UPDATE public.support_offers
  SET status = 'cancelled', responded_at = now()
  WHERE id = p_offer_id;

  UPDATE public.help_requests
  SET status = 'approved', updated_at = now()
  WHERE id = v_request.id;
END;
$$;

REVOKE ALL ON FUNCTION public.cancel_accepted_offer(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.cancel_accepted_offer(uuid) TO authenticated;

-- 4.7 Review Program Application (Atomic capacity increment)
CREATE OR REPLACE FUNCTION public.review_program_application(
  p_application_id uuid,
  p_decision public.application_status
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_app public.program_applications%ROWTYPE;
  v_prog public.aid_programs%ROWTYPE;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  IF p_decision NOT IN ('approved', 'waitlisted', 'declined') THEN
    RAISE EXCEPTION 'Invalid review decision';
  END IF;

  SELECT * INTO v_app FROM public.program_applications WHERE id = p_application_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Application not found';
  END IF;

  SELECT * INTO v_prog FROM public.aid_programs WHERE id = v_app.program_id FOR UPDATE;
  IF v_prog.organization_id <> auth.uid() AND public.current_user_role() <> 'admin' THEN
    RAISE EXCEPTION 'Only the owning organization or admin may review applications';
  END IF;

  IF v_app.status <> 'pending' THEN
    RAISE EXCEPTION 'Only pending applications can be reviewed';
  END IF;

  IF p_decision = 'approved' THEN
    IF v_prog.capacity_used + v_app.requested_beneficiaries > v_prog.capacity_total THEN
      RAISE EXCEPTION 'Insufficient program capacity remaining';
    END IF;

    UPDATE public.aid_programs
    SET capacity_used = capacity_used + v_app.requested_beneficiaries
    WHERE id = v_prog.id;
  END IF;

  UPDATE public.program_applications
  SET status = p_decision
  WHERE id = p_application_id;
END;
$$;

REVOKE ALL ON FUNCTION public.review_program_application(uuid, public.application_status) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.review_program_application(uuid, public.application_status) TO authenticated;

-- 4.8 Cancel Program Application (Atomic capacity release if previously approved)
CREATE OR REPLACE FUNCTION public.cancel_program_application(p_application_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_app public.program_applications%ROWTYPE;
  v_prog public.aid_programs%ROWTYPE;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  SELECT * INTO v_app FROM public.program_applications WHERE id = p_application_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Application not found';
  END IF;

  SELECT * INTO v_prog FROM public.aid_programs WHERE id = v_app.program_id FOR UPDATE;

  IF v_app.applicant_id <> auth.uid() AND v_prog.organization_id <> auth.uid() AND public.current_user_role() <> 'admin' THEN
    RAISE EXCEPTION 'Unauthorized to cancel this application';
  END IF;

  IF v_app.status NOT IN ('pending', 'approved', 'waitlisted') THEN
    RAISE EXCEPTION 'Application cannot be cancelled in its current state';
  END IF;

  IF v_app.status = 'approved' THEN
    UPDATE public.aid_programs
    SET capacity_used = GREATEST(0, capacity_used - v_app.requested_beneficiaries)
    WHERE id = v_prog.id;
  END IF;

  UPDATE public.program_applications
  SET status = 'cancelled'
  WHERE id = p_application_id;
END;
$$;

REVOKE ALL ON FUNCTION public.cancel_program_application(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.cancel_program_application(uuid) TO authenticated;
