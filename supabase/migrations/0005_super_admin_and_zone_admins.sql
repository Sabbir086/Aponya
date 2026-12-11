-- ============================================================================
-- APONYA Migration 0005: Fixed Super Admin (All Zones) & 1 Admin Per Zone
-- ============================================================================

-- 1. Add is_super_admin column to profiles
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS is_super_admin boolean NOT NULL DEFAULT false;

-- 2. Promote fixed Super Admin (joysabbir086@gmail.com) and deduplicate any
--    pre-existing Zone Admins on the same zone before adding unique indexes.
DO $$
DECLARE
  v_super_uid uuid;
BEGIN
  SELECT id INTO v_super_uid
  FROM auth.users
  WHERE lower(email) = 'joysabbir086@gmail.com'
  LIMIT 1;

  IF v_super_uid IS NOT NULL THEN
    INSERT INTO public.profiles (
      id,
      role,
      is_super_admin,
      display_name,
      masked_name,
      verification_status,
      primary_zone_id,
      preferred_lang
    )
    VALUES (
      v_super_uid,
      'admin',
      true,
      'Super Admin',
      'Super Admin',
      'active',
      NULL,
      'bn'
    )
    ON CONFLICT (id) DO UPDATE
    SET role = 'admin',
        is_super_admin = true,
        verification_status = 'active',
        primary_zone_id = NULL,
        updated_at = now();
  END IF;

  -- If multiple pre-existing non-super admins share the same primary_zone_id,
  -- keep the newest one per zone and revert older duplicates to citizen.
  WITH ranked_zone_admins AS (
    SELECT
      id,
      ROW_NUMBER() OVER (
        PARTITION BY primary_zone_id
        ORDER BY updated_at DESC, created_at DESC, id DESC
      ) AS rn
    FROM public.profiles
    WHERE role = 'admin'
      AND is_super_admin = false
      AND verification_status = 'active'
      AND primary_zone_id IS NOT NULL
  )
  UPDATE public.profiles p
  SET role = 'citizen',
      updated_at = now()
  FROM ranked_zone_admins r
  WHERE p.id = r.id
    AND r.rn > 1;
END;
$$;

-- 3. Constraints & Unique Partial Indexes
-- Super Admin must always be role='admin', verification_status='active', and
-- primary_zone_id IS NULL (covers all zones, not restricted to one zone).
ALTER TABLE public.profiles
  DROP CONSTRAINT IF EXISTS chk_super_admin_shape;

ALTER TABLE public.profiles
  ADD CONSTRAINT chk_super_admin_shape CHECK (
    (is_super_admin = false)
    OR (role = 'admin' AND verification_status = 'active' AND primary_zone_id IS NULL)
  );

-- Enforce at most ONE Super Admin in the entire platform
CREATE UNIQUE INDEX IF NOT EXISTS idx_profiles_single_super_admin
  ON public.profiles (is_super_admin)
  WHERE is_super_admin = true;

-- Enforce at most ONE active Zone Admin per Dhaka operational zone
CREATE UNIQUE INDEX IF NOT EXISTS idx_profiles_one_admin_per_zone
  ON public.profiles (primary_zone_id)
  WHERE role = 'admin'
    AND is_super_admin = false
    AND verification_status = 'active'
    AND primary_zone_id IS NOT NULL;

-- 4. Trigger to make the Super Admin account fixed & immutable
CREATE OR REPLACE FUNCTION public.protect_super_admin()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN
    IF OLD.is_super_admin = true THEN
      RAISE EXCEPTION 'Fixed Super Admin account cannot be deleted';
    END IF;
    RETURN OLD;
  END IF;

  IF TG_OP = 'UPDATE' AND OLD.is_super_admin = true THEN
    IF NEW.is_super_admin IS DISTINCT FROM OLD.is_super_admin
       OR NEW.role IS DISTINCT FROM OLD.role
       OR NEW.verification_status IS DISTINCT FROM OLD.verification_status
       OR NEW.primary_zone_id IS DISTINCT FROM OLD.primary_zone_id THEN
      RAISE EXCEPTION 'Fixed Super Admin role, status, and all-zone scope cannot be modified';
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_protect_super_admin ON public.profiles;
CREATE TRIGGER trg_protect_super_admin
  BEFORE UPDATE OR DELETE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.protect_super_admin();

-- 5. Hardened helper: is_super_admin()
CREATE OR REPLACE FUNCTION public.is_super_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid()
      AND role = 'admin'
      AND is_super_admin = true
      AND verification_status = 'active'
  );
$$;

REVOKE ALL ON FUNCTION public.is_super_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_super_admin() TO authenticated;

-- 6. Tighten profiles UPDATE RLS so regular Zone Admins cannot promote/modify Admins
DROP POLICY IF EXISTS "Users update own non-privileged profile fields" ON public.profiles;
CREATE POLICY "Users update own non-privileged profile fields"
ON public.profiles FOR UPDATE
TO authenticated
USING (id = auth.uid())
WITH CHECK (
  id = auth.uid()
  AND role = (SELECT p.role FROM public.profiles p WHERE p.id = auth.uid())
  AND verification_status = (SELECT p.verification_status FROM public.profiles p WHERE p.id = auth.uid())
  AND is_super_admin = (SELECT p.is_super_admin FROM public.profiles p WHERE p.id = auth.uid())
);

DROP POLICY IF EXISTS "Admin updates any profile for verification" ON public.profiles;
DROP POLICY IF EXISTS "Admin updates non-admin profiles for verification" ON public.profiles;
CREATE POLICY "Admin updates non-admin profiles for verification"
ON public.profiles FOR UPDATE
TO authenticated
USING (
  public.current_user_role() = 'admin'
  AND role <> 'admin'
  AND is_super_admin = false
)
WITH CHECK (
  public.current_user_role() = 'admin'
  AND role IN ('citizen', 'volunteer', 'organization')
  AND is_super_admin = false
);

-- 7. Atomic RPC: assign_zone_admin (Super Admin only)
CREATE OR REPLACE FUNCTION public.assign_zone_admin(
  p_target_user_id uuid,
  p_zone_id text DEFAULT NULL,
  p_action text DEFAULT 'approve'
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_actor_id uuid := auth.uid();
  v_target public.profiles%ROWTYPE;
  v_zone_exists boolean;
BEGIN
  IF NOT public.is_super_admin() THEN
    RAISE EXCEPTION 'Only the Super Admin can approve or manage Zone Admins';
  END IF;

  IF p_action NOT IN ('approve', 'revoke') THEN
    RAISE EXCEPTION 'Invalid action: %', p_action;
  END IF;

  SELECT * INTO v_target
  FROM public.profiles
  WHERE id = p_target_user_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Target user profile not found';
  END IF;

  IF v_target.is_super_admin THEN
    RAISE EXCEPTION 'Fixed Super Admin account cannot be modified';
  END IF;

  IF p_action = 'approve' THEN
    IF p_zone_id IS NULL THEN
      RAISE EXCEPTION 'A Dhaka operational zone must be selected for a Zone Admin';
    END IF;

    SELECT EXISTS (SELECT 1 FROM public.zones WHERE id = p_zone_id) INTO v_zone_exists;
    IF NOT v_zone_exists THEN
      RAISE EXCEPTION 'Invalid zone_id: %', p_zone_id;
    END IF;

    IF EXISTS (
      SELECT 1 FROM public.profiles
      WHERE role = 'admin'
        AND is_super_admin = false
        AND verification_status = 'active'
        AND primary_zone_id = p_zone_id
        AND id <> p_target_user_id
    ) THEN
      RAISE EXCEPTION 'Zone % already has an active Admin', p_zone_id;
    END IF;

    UPDATE public.profiles
    SET role = 'admin',
        verification_status = 'active',
        primary_zone_id = p_zone_id,
        is_super_admin = false,
        updated_at = now()
    WHERE id = p_target_user_id;

    INSERT INTO public.audit_logs (actor_id, action, target_type, target_id, metadata)
    VALUES (
      v_actor_id,
      'assign_zone_admin',
      'profile',
      p_target_user_id,
      jsonb_build_object('zone_id', p_zone_id, 'previous_role', v_target.role)
    );
  ELSE
    IF v_target.role <> 'admin' THEN
      RAISE EXCEPTION 'Target user is not a Zone Admin';
    END IF;

    UPDATE public.profiles
    SET role = 'citizen',
        verification_status = 'active',
        updated_at = now()
    WHERE id = p_target_user_id;

    INSERT INTO public.audit_logs (actor_id, action, target_type, target_id, metadata)
    VALUES (
      v_actor_id,
      'revoke_zone_admin',
      'profile',
      p_target_user_id,
      jsonb_build_object('previous_zone_id', v_target.primary_zone_id)
    );
  END IF;
END;
$$;

REVOKE ALL ON FUNCTION public.assign_zone_admin(uuid, text, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.assign_zone_admin(uuid, text, text) TO authenticated;
