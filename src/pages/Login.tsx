// ==========================================================================
// APAG-SIS-Unified | Trang Đăng Nhập (bieu-mau-2026 UI + shadcn/ui)
// ==========================================================================

import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  GraduationCap,
  Lock,
  Shield,
  ShieldCheck,
  User as UserIcon,
  UserCheck,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Utils } from '../utils/utils';
import { ApagLogo } from '../components/common/ApagLogo';
import { Button, Card, Input } from '@/components/ui';

export const Login: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const fromPath = (location.state as { from?: { pathname?: string } } | null)?.from?.pathname;

  const [username, setUsername] = useState('student');
  const [password, setPassword] = useState('123456');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedDemoRole, setSelectedDemoRole] = useState<'student' | 'advisor' | 'admin'>('student');

  const executeLogin = async (u: string, p: string) => {
    if (!u.trim() || !p) {
      Utils.showToast('Vui lòng nhập đầy đủ tài khoản và mật khẩu.', 'warning');
      return;
    }

    setIsSubmitting(true);
    const res = await login(u, p, rememberMe);
    setIsSubmitting(false);

    if (res.success) {
      Utils.showToast('Đăng nhập thành công!', 'success');
      if (fromPath && fromPath !== '/login') {
        navigate(fromPath, { replace: true });
        return;
      }
      const session = JSON.parse(
        localStorage.getItem('apag_session') || sessionStorage.getItem('apag_session') || '{}'
      );
      if (session.role === 'admin') {
        navigate('/admin/dashboard');
      } else if (session.role === 'advisor') {
        navigate('/advisor/dashboard');
      } else {
        navigate('/student/dashboard');
      }
    } else {
      Utils.showToast(res.error || 'Tài khoản hoặc mật khẩu không chính xác', 'error');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    executeLogin(username, password);
  };

  const handleDemoLogin = (
    role: 'student' | 'advisor' | 'admin',
    demoUser: string,
    demoPass: string
  ) => {
    setSelectedDemoRole(role);
    setUsername(demoUser);
    setPassword(demoPass);
    executeLogin(demoUser, demoPass);
  };

  return (
    <main className="min-h-[100dvh] w-full bg-surface-canvas flex flex-col items-center justify-center px-4 py-8">
      <div className="w-full max-w-[440px] mb-3 flex items-center justify-between gap-3">
        <Link
          to="/portal"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:text-brand-navy transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Quay lại Cổng công khai</span>
        </Link>
        <Link
          to="/portal/forms"
          className="text-xs font-semibold text-brand-navy hover:underline tabular-nums"
        >
          Xem 48 biểu mẫu
        </Link>
      </div>

      <Card className="w-full max-w-[440px] overflow-hidden shadow-modal">
        {/* Dual-color top bar */}
        <div className="h-1 w-full flex" aria-hidden="true">
          <span className="w-3/4 bg-brand-navy" />
          <span className="w-1/4 bg-brand-red" />
        </div>

        <div className="p-6 sm:p-8 flex flex-col gap-5">
          <div className="flex flex-col items-center text-center gap-2.5">
            <ApagLogo size="lg" />
            <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
              Đăng nhập hệ thống
            </h1>
            <p className="text-xs text-slate-600">
              Cổng Biểu mẫu Học vụ &amp; Cố vấn Thông minh APAG SIS
            </p>
          </div>

          <form className="flex flex-col gap-4" onSubmit={handleSubmit} noValidate>
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-slate-800" htmlFor="usernameInput">
                Tài khoản
              </label>
              <div className="relative">
                <UserIcon
                  size={16}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                  aria-hidden="true"
                />
                <Input
                  type="text"
                  id="usernameInput"
                  placeholder="Nhập mã sinh viên hoặc tài khoản..."
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                  autoComplete="username"
                  className="pl-9"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-slate-800" htmlFor="passwordInput">
                Mật khẩu
              </label>
              <div className="relative">
                <Lock
                  size={16}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                  aria-hidden="true"
                />
                <Input
                  type={showPassword ? 'text' : 'password'}
                  id="passwordInput"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  autoComplete="current-password"
                  className="pl-9 pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  title={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                  aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 text-xs">
              <label className="inline-flex items-center gap-2 text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="rounded border-slate-300 text-brand-navy focus:ring-brand-navy"
                />
                <span>Duy trì đăng nhập</span>
              </label>
              <button
                type="button"
                onClick={() =>
                  Utils.showToast(
                    'Vui lòng liên hệ Phòng Đào tạo (daotao@apag.edu.vn) để cấp lại mật khẩu.',
                    'info'
                  )
                }
                className="font-semibold text-brand-navy hover:underline cursor-pointer"
              >
                Quên mật khẩu?
              </button>
            </div>

            <Button type="submit" size="lg" className="w-full font-bold" disabled={isSubmitting}>
              <span>{isSubmitting ? 'Đang đăng nhập...' : 'Đăng nhập'}</span>
              <ArrowRight size={16} aria-hidden="true" />
            </Button>
          </form>

          <div className="pt-3 border-t border-slate-200 flex items-center justify-center gap-1.5 text-xs text-slate-500">
            <Shield size={14} className="text-brand-navy shrink-0" aria-hidden="true" />
            <span>Chuẩn hóa theo QĐ 458/QĐ-HVHC &amp; TT 08/2021/TT-BGDĐT</span>
          </div>
        </div>
      </Card>

      {/* Demo Quick Role Switcher */}
      <Card className="w-full max-w-[440px] mt-4 p-4 flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="font-bold text-brand-navy">Tài khoản trải nghiệm demo</span>
          <span className="text-slate-500">Bấm để đăng nhập nhanh</span>
        </div>

        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => handleDemoLogin('student', 'student', '123456')}
            className={`p-2.5 rounded-lg border text-left transition-colors cursor-pointer flex flex-col gap-1 ${
              selectedDemoRole === 'student'
                ? 'bg-brand-navyLight border-brand-navy text-brand-navy'
                : 'bg-white border-slate-200 hover:border-brand-navy/40 text-slate-800'
            }`}
          >
            <GraduationCap size={16} className="text-brand-navy" aria-hidden="true" />
            <div className="text-xs font-bold">Sinh viên</div>
            <div className="text-[11px] text-slate-600 truncate">Trần Mạnh Hà</div>
          </button>

          <button
            type="button"
            onClick={() => handleDemoLogin('advisor', 'advisor', '123456')}
            className={`p-2.5 rounded-lg border text-left transition-colors cursor-pointer flex flex-col gap-1 ${
              selectedDemoRole === 'advisor'
                ? 'bg-brand-navyLight border-brand-navy text-brand-navy'
                : 'bg-white border-slate-200 hover:border-brand-navy/40 text-slate-800'
            }`}
          >
            <UserCheck size={16} className="text-brand-navy" aria-hidden="true" />
            <div className="text-xs font-bold">Cố vấn HT</div>
            <div className="text-[11px] text-slate-600 truncate">TS. Nguyễn N.Thành</div>
          </button>

          <button
            type="button"
            onClick={() => handleDemoLogin('admin', 'admin', '123456')}
            className={`p-2.5 rounded-lg border text-left transition-colors cursor-pointer flex flex-col gap-1 ${
              selectedDemoRole === 'admin'
                ? 'bg-brand-navyLight border-brand-navy text-brand-navy'
                : 'bg-white border-slate-200 hover:border-brand-navy/40 text-slate-800'
            }`}
          >
            <ShieldCheck size={16} className="text-brand-red" aria-hidden="true" />
            <div className="text-xs font-bold">Quản trị Khoa</div>
            <div className="text-[11px] text-slate-600 truncate">Phòng Đào tạo</div>
          </button>
        </div>
      </Card>

      <div id="toast-root" className="toast-container"></div>
    </main>
  );
};
