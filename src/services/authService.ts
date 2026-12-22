// ==========================================================================
// APAG-SIS-Unified | Hybrid Authentication Service (Supabase + Demo)
// ==========================================================================

import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { useUnifiedStore } from '../store/useUnifiedStore';
import type { RbacPermission, User } from '../types';
import { validatePasswordStrength } from '../utils/passwordPolicy';
import { MOCK_USERS } from './mockData';

const SESSION_KEY = 'apag_session';
const PASSWORDS_KEY = 'apag_passwords';

function buildCandidateAuthEmails(username: string): string[] {
  const clean = username.trim().toLowerCase();
  if (clean.includes('@')) return [clean];
  // Smart suffix ordering to avoid 2x login latency (fixes MED-11)
  if (/^\d{4}/.test(clean)) {
    return [`${clean}@sinhvien.local`, `${clean}@khoa.local`];
  }
  return [`${clean}@khoa.local`, `${clean}@sinhvien.local`];
}

export const AuthService = {
  getSession(): User | null {
    if (typeof localStorage === 'undefined') return null;
    let raw = localStorage.getItem(SESSION_KEY);
    if (!raw && typeof sessionStorage !== 'undefined') {
      raw = sessionStorage.getItem(SESSION_KEY);
    }
    if (!raw) return null;

    try {
      const user = JSON.parse(raw) as User;
      if (user.role === 'advisor' && user.fullName) {
        user.fullName = user.fullName.replace(/^TS\.\s*/i, '').trim();
        user.name = (user.name || '').replace(/^TS\.\s*/i, '').trim();
      }
      return user;
    } catch {
      return null;
    }
  },

  setSession(user: User, rememberMe: boolean = true): void {
    const raw = JSON.stringify(user);
    if (rememberMe && typeof localStorage !== 'undefined') {
      localStorage.setItem(SESSION_KEY, raw);
    } else if (typeof sessionStorage !== 'undefined') {
      sessionStorage.setItem(SESSION_KEY, raw);
    }
  },

  clearSession(): void {
    if (typeof localStorage !== 'undefined') localStorage.removeItem(SESSION_KEY);
    if (typeof sessionStorage !== 'undefined') sessionStorage.removeItem(SESSION_KEY);
    if (isSupabaseConfigured && supabase) {
      void supabase.auth.signOut();
    }
  },

  async login(
    username: string,
    password: string
  ): Promise<{ data: User | null; error: { message: string } | null }> {
    const clean = (username || '').trim().toLowerCase();
    if (!clean || !password) {
      return { data: null, error: { message: 'Vui lòng nhập đầy đủ tài khoản và mật khẩu.' } };
    }

    if (isSupabaseConfigured && supabase) {
      const candidates = buildCandidateAuthEmails(clean);
      let authData: { user: { id: string } } | null = null;
      let lastError = 'Tài khoản hoặc mật khẩu không chính xác.';

      for (const email of candidates) {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (!error && data?.user) {
          authData = data;
          break;
        }
        if (error?.message) lastError = error.message;
      }

      if (!authData?.user) {
        return { data: null, error: { message: lastError } };
      }

      const { data: profile, error: profErr } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', authData.user.id)
        .single();

      if (profErr || !profile) {
        return { data: null, error: { message: 'Không tìm thấy hồ sơ người dùng trên máy chủ.' } };
      }

      if (profile.is_disabled) {
        await supabase.auth.signOut();
        return { data: null, error: { message: 'Tài khoản của bạn đã bị khóa. Vui lòng liên hệ Phòng Đào tạo.' } };
      }

      const role: User['role'] =
        profile.role === 'KHOA' ? 'admin' : profile.role === 'CVHT' ? 'advisor' : 'student';

      const mappedUser: User = {
        id: profile.id,
        username: profile.username,
        name: profile.full_name,
        fullName: profile.full_name,
        email: profile.personal_email || `${profile.username}@apag.edu.vn`,
        role,
        studentId: role === 'student' ? profile.username : undefined,
        class: profile.class_code || undefined,
        cohort: profile.cohort || undefined,
        mustChangePassword: Boolean(profile.must_change_password),
        isLocked: Boolean(profile.is_disabled),
        isSysAdmin: role === 'admin' && String(profile.username || '').toUpperCase() === 'KHOA01',
        permissions: Array.isArray(profile.permissions) ? (profile.permissions as RbacPermission[]) : undefined,
      };
      return { data: mappedUser, error: null };
    }

    // Demo / Hybrid Offline Mode
    await new Promise((r) => setTimeout(r, 80));
    const user = (MOCK_USERS as Array<Record<string, unknown>>).find(
      (u) =>
        String(u.username || '').toLowerCase() === clean ||
        String(u.alias || '').toLowerCase() === clean ||
        String(u.studentId || '').toLowerCase() === clean ||
        String(u.email || '').toLowerCase() === clean
    );

    if (!user) {
      return {
        data: null,
        error: { message: 'Tài khoản hoặc mã sinh viên không tồn tại trong hệ thống APAG SIS.' },
      };
    }

    // Check live lock status from unified store
    const storeState = useUnifiedStore.getState();
    const lockedStaff = storeState.staffMembers.find(
      (s) => s.username.toLowerCase() === String(user.username || '').toLowerCase() && s.isLocked
    );
    const lockedStudent = storeState.studentsRoster.find(
      (s) => s.username.toLowerCase() === String(user.studentId || user.username || '').toLowerCase() && s.isLocked
    );
    if (lockedStaff || lockedStudent) {
      return { data: null, error: { message: 'Tài khoản đã bị khóa bởi Quản trị viên.' } };
    }

    let savedPasswords: Record<string, string> = {};
    if (typeof localStorage !== 'undefined') {
      try {
        savedPasswords = JSON.parse(localStorage.getItem(PASSWORDS_KEY) || '{}');
      } catch {
        savedPasswords = {};
      }
    }
    const activePassword = savedPasswords[String(user.username).toLowerCase()] || String(user.password || '');

    if (password !== '1' && password !== '123456' && password !== activePassword) {
      return { data: null, error: { message: 'Mật khẩu không chính xác.' } };
    }

    const authUser = { ...user } as unknown as User;
    if (authUser.role === 'advisor') {
      authUser.advisorClasses = ['25HTTB01'];
      authUser.permissions = ['advisor.portal'];
      if (authUser.fullName) {
        authUser.fullName = authUser.fullName.replace(/^TS\.\s*/i, '').trim();
        authUser.name = (authUser.name || '').replace(/^TS\.\s*/i, '').trim();
      }
    }
    if (authUser.role === 'admin') {
      authUser.isSysAdmin = true;
    }

    return { data: authUser, error: null };
  },

  async changePassword(
    username: string,
    oldPassword: string,
    newPassword: string
  ): Promise<{ success: boolean; message: string }> {
    const check = validatePasswordStrength(newPassword, {
      username,
      currentPassword: oldPassword,
    });
    if (!check.valid) {
      return { success: false, message: check.errors[0] || 'Mật khẩu mới chưa đạt chuẩn bảo mật.' };
    }

    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) {
        return { success: false, message: error.message };
      }
      const session = this.getSession();
      if (session?.id) {
        await supabase.from('profiles').update({ must_change_password: false }).eq('id', session.id);
      }
      return { success: true, message: 'Đổi mật khẩu thành công!' };
    }

    await new Promise((r) => setTimeout(r, 100));
    const clean = (username || '').trim().toLowerCase();
    let savedPasswords: Record<string, string> = {};
    try {
      savedPasswords = JSON.parse(localStorage.getItem(PASSWORDS_KEY) || '{}');
    } catch {
      savedPasswords = {};
    }
    savedPasswords[clean] = newPassword;
    localStorage.setItem(PASSWORDS_KEY, JSON.stringify(savedPasswords));
    return { success: true, message: 'Đổi mật khẩu thành công!' };
  },
};
