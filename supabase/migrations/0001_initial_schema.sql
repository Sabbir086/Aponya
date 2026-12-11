-- ============================================================================
-- APONYA Phase 1 — Migration 0001: Core Enums, Tables, Constraints, Indexes,
-- and Dhaka 8 Operational Zones Seed
-- ============================================================================

-- 1. Enums
CREATE TYPE public.user_role AS ENUM ('citizen', 'volunteer', 'organization', 'admin');
CREATE TYPE public.org_type AS ENUM ('government', 'ngo', 'community');
CREATE TYPE public.verification_status AS ENUM ('active', 'pending', 'under_review', 'verified', 'rejected', 'suspended');
CREATE TYPE public.help_category AS ENUM (
  'food_support',
  'education',
  'clothing',
  'medical_assistance',
  'emergency_essentials',
  'other'
);
CREATE TYPE public.urgency_level AS ENUM ('low', 'medium', 'high', 'critical');
CREATE TYPE public.request_status AS ENUM (
  'pending_review',
  'approved',
  'rejected',
  'matched',
  'in_progress',
  'fulfilled',
  'closed'
);
CREATE TYPE public.offer_status AS ENUM (
  'pending',
  'accepted',
  'in_progress',
  'declined',
  'withdrawn',
  'cancelled',
  'completed'
);
CREATE TYPE public.community_need_status AS ENUM ('pending_review', 'published', 'rejected', 'addressed', 'archived');
CREATE TYPE public.program_status AS ENUM ('active', 'paused', 'completed', 'suspended');
CREATE TYPE public.application_status AS ENUM ('pending', 'approved', 'waitlisted', 'declined', 'cancelled', 'completed');

-- 2. Operational Zones (8 Dhaka Aponya Operational Zones — NOT official DNCC/DSCC boundaries)
CREATE TABLE public.zones (
  id text PRIMARY KEY,
  name_en text NOT NULL,
  name_bn text NOT NULL,
  coverage_en text NOT NULL,
  coverage_bn text NOT NULL,
  adjacent_zone_ids text[] NOT NULL DEFAULT '{}',
  is_enabled boolean NOT NULL DEFAULT true,
  display_order int NOT NULL UNIQUE
);

-- 3. Public-Safe Profiles (No phone numbers or exact street addresses)
CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.user_role NOT NULL DEFAULT 'citizen',
  display_name text NOT NULL CHECK (char_length(trim(display_name)) >= 2),
  masked_name text NOT NULL,
  verification_status public.verification_status NOT NULL DEFAULT 'active',
  verification_note text,
  primary_zone_id text REFERENCES public.zones(id),
  preferred_lang text NOT NULL DEFAULT 'bn' CHECK (preferred_lang IN ('bn', 'en')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 4. Isolated Private Contacts (Strictly gated by RLS)
CREATE TABLE public.profile_contacts (
  user_id uuid PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  phone text NOT NULL CHECK (char_length(trim(phone)) >= 6),
  alternate_phone text,
  address_note text,
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 5. Volunteer Profiles
CREATE TABLE public.volunteer_profiles (
  user_id uuid PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  categories public.help_category[] NOT NULL DEFAULT '{}',
  served_zone_ids text[] NOT NULL DEFAULT '{}',
  availability_status text NOT NULL DEFAULT 'available' CHECK (availability_status IN ('available', 'busy', 'offline')),
  max_active_tasks int NOT NULL DEFAULT 3 CHECK (max_active_tasks > 0 AND max_active_tasks <= 20),
  nid_or_ref_note text,
  bio text
);

-- 6. Organization Profiles
CREATE TABLE public.organization_profiles (
  user_id uuid PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  org_type public.org_type NOT NULL,
  org_name_bn text,
  registration_no text,
  categories public.help_category[] NOT NULL DEFAULT '{}',
  served_zone_ids text[] NOT NULL DEFAULT '{}',
  description text
);

-- 7. Individual Help Requests (Concept 1)
CREATE TABLE public.help_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  requester_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title text NOT NULL CHECK (char_length(trim(title)) >= 4),
  description text NOT NULL CHECK (char_length(trim(description)) >= 10),
  category public.help_category NOT NULL,
  zone_id text NOT NULL REFERENCES public.zones(id),
  urgency public.urgency_level NOT NULL DEFAULT 'medium',
  beneficiary_count int NOT NULL DEFAULT 1 CHECK (beneficiary_count > 0),
  status public.request_status NOT NULL DEFAULT 'pending_review',
  moderation_note text,
  reviewed_by uuid REFERENCES public.profiles(id),
  reviewed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 8. Support Offers
CREATE TABLE public.support_offers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  request_id uuid NOT NULL REFERENCES public.help_requests(id) ON DELETE CASCADE,
  responder_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  message text NOT NULL CHECK (char_length(trim(message)) >= 5),
  match_score int CHECK (match_score IS NULL OR (match_score >= 0 AND match_score <= 100)),
  status public.offer_status NOT NULL DEFAULT 'pending',
  created_at timestamptz NOT NULL DEFAULT now(),
  responded_at timestamptz
);

-- 9. Community Need Reports (Concept 2)
CREATE TABLE public.community_needs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reporter_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title text NOT NULL CHECK (char_length(trim(title)) >= 4),
  description text NOT NULL CHECK (char_length(trim(description)) >= 10),
  category public.help_category NOT NULL,
  zone_id text NOT NULL REFERENCES public.zones(id),
  locality_landmark text NOT NULL CHECK (char_length(trim(locality_landmark)) >= 3),
  affected_households int CHECK (affected_households IS NULL OR affected_households > 0),
  urgency public.urgency_level NOT NULL DEFAULT 'medium',
  status public.community_need_status NOT NULL DEFAULT 'pending_review',
  moderation_note text,
  reviewed_by uuid REFERENCES public.profiles(id),
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 10. Organization Aid Programs (Concept 3)
CREATE TABLE public.aid_programs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title text NOT NULL CHECK (char_length(trim(title)) >= 4),
  description text NOT NULL CHECK (char_length(trim(description)) >= 10),
  category public.help_category NOT NULL,
  target_zone_ids text[] NOT NULL CHECK (cardinality(target_zone_ids) >= 1),
  capacity_total int NOT NULL CHECK (capacity_total > 0),
  capacity_used int NOT NULL DEFAULT 0 CHECK (capacity_used >= 0 AND capacity_used <= capacity_total),
  schedule_text text NOT NULL CHECK (char_length(trim(schedule_text)) >= 3),
  status public.program_status NOT NULL DEFAULT 'active',
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 11. Community Need Pledges
CREATE TABLE public.community_need_pledges (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  need_id uuid NOT NULL REFERENCES public.community_needs(id) ON DELETE CASCADE,
  responder_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  aid_program_id uuid REFERENCES public.aid_programs(id) ON DELETE SET NULL,
  pledge_note text NOT NULL CHECK (char_length(trim(pledge_note)) >= 4),
  status text NOT NULL DEFAULT 'pledged' CHECK (status IN ('pledged', 'in_progress', 'completed')),
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 12. Program Applications
CREATE TABLE public.program_applications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  program_id uuid NOT NULL REFERENCES public.aid_programs(id) ON DELETE CASCADE,
  applicant_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  requested_beneficiaries int NOT NULL DEFAULT 1 CHECK (requested_beneficiaries > 0),
  note text,
  status public.application_status NOT NULL DEFAULT 'pending',
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (program_id, applicant_id)
);

-- 13. In-App Notifications
CREATE TABLE public.notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title_bn text NOT NULL,
  title_en text NOT NULL,
  body_bn text NOT NULL,
  body_en text NOT NULL,
  link_url text,
  is_read boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 14. Admin Audit Logs
CREATE TABLE public.audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  action text NOT NULL,
  target_type text NOT NULL,
  target_id uuid NOT NULL,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 15. Concurrency & Performance Indexes
CREATE UNIQUE INDEX uniq_one_active_offer_per_request
  ON public.support_offers (request_id)
  WHERE status IN ('accepted', 'in_progress', 'completed');

CREATE UNIQUE INDEX uniq_one_active_offer_per_responder
  ON public.support_offers (request_id, responder_id)
  WHERE status IN ('pending', 'accepted', 'in_progress');

CREATE INDEX idx_help_requests_public
  ON public.help_requests (status, zone_id, category, urgency, created_at DESC);

CREATE INDEX idx_community_needs_public
  ON public.community_needs (status, zone_id, category, created_at DESC);

CREATE INDEX idx_aid_programs_active
  ON public.aid_programs (status, category)
  WHERE status = 'active';

CREATE INDEX idx_support_offers_request
  ON public.support_offers (request_id, status);

CREATE INDEX idx_notifications_user_unread
  ON public.notifications (user_id, is_read, created_at DESC);

-- 16. Seed Dhaka's 8 Aponya Operational Zones (All enabled initially)
INSERT INTO public.zones (id, name_en, name_bn, coverage_en, coverage_bn, adjacent_zone_ids, is_enabled, display_order)
VALUES
  ('zone_01', 'Uttara & Airport Zone', 'উত্তরা ও বিমানবন্দর অঞ্চল', 'Uttara sectors, Dakshinkhan, Airport corridor', 'উত্তরা সেক্টরসমূহ, দক্ষিণখান, বিমানবন্দর এলাকা', ARRAY['zone_02', 'zone_03'], true, 1),
  ('zone_02', 'Mirpur & Pallabi Zone', 'মিরপুর ও পল্লবী অঞ্চল', 'Mirpur 1-14, Pallabi, Kazipara, Kafrul', 'মিরপুর ১-১৪, পল্লবী, কাজীপাড়া, কাফরুল', ARRAY['zone_01', 'zone_03', 'zone_04', 'zone_05'], true, 2),
  ('zone_03', 'Gulshan, Banani & Badda Zone', 'গুলশান, বনানী ও বাড্ডা অঞ্চল', 'Gulshan, Banani, Baridhara, Badda, Vatara', 'গুলশান, বনানী, বারিধারা, বাড্ডা, ভাটারা', ARRAY['zone_01', 'zone_02', 'zone_05', 'zone_06'], true, 3),
  ('zone_04', 'Dhanmondi & Mohammadpur Zone', 'ধানমন্ডি ও মোহাম্মদপুর অঞ্চল', 'Dhanmondi, Mohammadpur, Lalmatia, Adabor', 'ধানমন্ডি, মোহাম্মদপুর, লালমাটিয়া, আদাবর', ARRAY['zone_02', 'zone_05', 'zone_07'], true, 4),
  ('zone_05', 'Tejgaon, Farmgate & Ramna Zone', 'তেজগাঁও, ফার্মগেট ও রমনা অঞ্চল', 'Tejgaon, Farmgate, Karwan Bazar, Ramna, Shahbagh', 'তেজগাঁও, ফার্মগেট, কারওয়ান বাজার, রমনা, শাহবাগ', ARRAY['zone_02', 'zone_03', 'zone_04', 'zone_06', 'zone_07'], true, 5),
  ('zone_06', 'Motijheel, Rampura & Khilgaon Zone', 'মতিঝিল, রামপুরা ও খিলগাঁও অঞ্চল', 'Motijheel, Malibagh, Rampura, Khilgaon, Bashabo', 'মতিঝিল, মালিবাগ, রামপুরা, খিলগাঁও, বাসাবো', ARRAY['zone_03', 'zone_05', 'zone_07', 'zone_08'], true, 6),
  ('zone_07', 'Old Dhaka & Lalbagh Zone', 'পুরান ঢাকা ও লালবাগ অঞ্চল', 'Lalbagh, Chawkbazar, Kotwali, Sutrapur, Wari', 'লালবাগ, চকবাজার, কোতোয়ালি, সূত্রাপুর, ওয়ারী', ARRAY['zone_04', 'zone_05', 'zone_06', 'zone_08'], true, 7),
  ('zone_08', 'Jatrabari, Shyampur & Demra Zone', 'যাত্রাবাড়ী, শ্যামপুর ও ডেমরা অঞ্চল', 'Jatrabari, Shyampur, Demra, Kadamtali', 'যাত্রাবাড়ী, শ্যামপুর, ডেমরা, কদমতলী', ARRAY['zone_06', 'zone_07'], true, 8)
ON CONFLICT (id) DO NOTHING;
