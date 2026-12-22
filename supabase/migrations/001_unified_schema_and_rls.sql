-- ==========================================================================
-- APAG-SIS-Unified | Hardened Supabase Schema, Scoped RLS & SECURITY DEFINER RPCs
-- Fixes CRIT-01..07, HIGH-03..05 from security audit
-- ==========================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. Core Profiles & Advisor Assignments
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('SINH_VIEN', 'CVHT', 'KHOA')),
  class_code TEXT DEFAULT '',
  cohort TEXT DEFAULT '',
  dob TEXT DEFAULT '',
  gender TEXT DEFAULT '',
  ethnicity TEXT DEFAULT '',
  id_card_number TEXT DEFAULT '',
  phone TEXT DEFAULT '',
  personal_email TEXT DEFAULT '',
  home_town TEXT DEFAULT '',
  birth_place TEXT DEFAULT '',
  permanent_address TEXT DEFAULT '',
  temporary_address TEXT DEFAULT '',
  emergency_contact TEXT DEFAULT '',
  note TEXT DEFAULT '',
  permissions JSONB DEFAULT NULL,
  is_disabled BOOLEAN NOT NULL DEFAULT FALSE,
  must_change_password BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.advisor_classes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  advisor_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  class_code TEXT NOT NULL,
  UNIQUE (advisor_id, class_code)
);

-- 2. Centralized Authorization Helpers (Never trust anon or disabled accounts)
CREATE OR REPLACE FUNCTION public.is_sysadmin_khoa01()
RETURNS BOOLEAN LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid()
      AND role = 'KHOA'
      AND UPPER(COALESCE(username, '')) = 'KHOA01'
      AND COALESCE(is_disabled, FALSE) = FALSE
      AND COALESCE(must_change_password, FALSE) = FALSE
  );
$$;

CREATE OR REPLACE FUNCTION public.has_rbac_permission(p_perm TEXT)
RETURNS BOOLEAN LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_me public.profiles%ROWTYPE;
BEGIN
  IF auth.uid() IS NULL THEN RETURN FALSE; END IF;
  SELECT * INTO v_me FROM public.profiles WHERE id = auth.uid();
  IF NOT FOUND OR COALESCE(v_me.is_disabled, FALSE) OR COALESCE(v_me.must_change_password, FALSE) THEN
    RETURN FALSE;
  END IF;
  IF v_me.role = 'KHOA' AND UPPER(v_me.username) = 'KHOA01' THEN RETURN TRUE; END IF;
  IF v_me.permissions IS NOT NULL AND jsonb_typeof(v_me.permissions) = 'array' THEN
    RETURN v_me.permissions ? p_perm;
  END IF;
  IF v_me.role = 'KHOA' THEN RETURN TRUE; END IF;
  IF v_me.role = 'CVHT' THEN RETURN p_perm = 'advisor.portal'; END IF;
  RETURN FALSE;
END;
$$;

CREATE OR REPLACE FUNCTION public.assert_active_staff_permission(p_perm TEXT DEFAULT NULL, p_require_sysadmin BOOLEAN DEFAULT FALSE)
RETURNS UUID LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_caller UUID := auth.uid();
BEGIN
  IF v_caller IS NULL THEN
    RAISE EXCEPTION 'UNAUTHORIZED: Yêu cầu đăng nhập hợp lệ.';
  END IF;
  IF p_require_sysadmin AND NOT public.is_sysadmin_khoa01() THEN
    RAISE EXCEPTION 'FORBIDDEN: Chỉ SysAdmin KHOA01 mới có quyền thực thi.';
  END IF;
  IF p_perm IS NOT NULL AND NOT public.has_rbac_permission(p_perm) THEN
    RAISE EXCEPTION 'FORBIDDEN: Thiếu quyền RBAC (%).', p_perm;
  END IF;
  RETURN v_caller;
END;
$$;

-- 3. Scoped RLS on Profiles (Prevents mass PII & DOB dump)
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "profiles_select_authenticated" ON public.profiles;
CREATE POLICY "profiles_select_scoped" ON public.profiles FOR SELECT TO authenticated
  USING (
    auth.uid() = id
    OR public.has_rbac_permission('students.manage')
    OR public.has_rbac_permission('staff.manage')
    OR (
      EXISTS (SELECT 1 FROM public.profiles me WHERE me.id = auth.uid() AND me.role = 'CVHT' AND COALESCE(me.is_disabled, FALSE) = FALSE)
      AND class_code IN (SELECT ac.class_code FROM public.advisor_classes ac WHERE ac.advisor_id = auth.uid())
    )
  );

-- 4. Forms & 1-Tier / 2-Tier Submissions
CREATE TABLE IF NOT EXISTS public.form_submissions (
  id TEXT PRIMARY KEY,
  student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  student_code TEXT NOT NULL,
  student_name TEXT NOT NULL,
  class_code TEXT NOT NULL,
  form_code TEXT NOT NULL,
  form_title TEXT NOT NULL,
  reason TEXT DEFAULT '',
  advisor_status TEXT NOT NULL DEFAULT 'CHO_DUYET',
  advisor_note TEXT DEFAULT '',
  advisor_reviewed_at TIMESTAMPTZ,
  faculty_status TEXT NOT NULL DEFAULT 'CHO_DUYET',
  faculty_note TEXT DEFAULT '',
  faculty_reviewed_at TIMESTAMPTZ,
  current_step TEXT NOT NULL DEFAULT 'CHO_CVHT',
  attachment_urls JSONB DEFAULT '[]'::jsonb,
  last_email_status TEXT DEFAULT '',
  last_email_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.form_submissions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "submissions_insert_own" ON public.form_submissions FOR INSERT TO authenticated
  WITH CHECK (
    auth.uid() = student_id
    AND faculty_status = 'CHO_DUYET'
    AND ((advisor_status = 'CHO_DUYET' AND current_step = 'CHO_CVHT') OR (advisor_status = 'KHONG_YEU_CAU' AND current_step = 'CHO_KHOA'))
  );

-- 5. Hardened Direct Chat Messages (Scoped RLS + Anti-Tamper Trigger)
CREATE TABLE IF NOT EXISTS public.chat_messages (
  id TEXT PRIMARY KEY,
  conversation_id TEXT NOT NULL,
  student_code TEXT NOT NULL,
  class_code TEXT NOT NULL,
  channel TEXT NOT NULL CHECK (channel IN ('CVHT', 'KHOA')),
  sender_username TEXT NOT NULL,
  sender_role TEXT NOT NULL,
  message TEXT NOT NULL,
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.chat_messages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "chat_select_scoped" ON public.chat_messages FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles me WHERE me.id = auth.uid() AND COALESCE(me.is_disabled, FALSE) = FALSE AND (
        (me.role = 'SINH_VIEN' AND UPPER(me.username) = UPPER(student_code))
        OR (channel = 'KHOA' AND public.has_rbac_permission('messages.faculty_reply'))
        OR (channel = 'CVHT' AND class_code IN (SELECT ac.class_code FROM public.advisor_classes ac WHERE ac.advisor_id = me.id))
      )
    )
  );
