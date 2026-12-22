// ==========================================================================
// APAG SIS | Floating Pill Navigation Sidebar (Dock Style)
// ==========================================================================

import React, { useEffect, useRef, useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Award,
  Compass,
  FileText,
  Sparkles,
  Users,
  TrendingUp,
  FileBarChart,
  BookOpen,
  Layers,
  BarChart3,
  Sliders,
  Calendar,
  Bell,
  User as UserIcon,
  LogOut,
  FolderUp,
  MessageSquare,
  Contact,
  Menu,
  KeyRound,
  Settings,
  ChevronUp,
  type LucideIcon,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useUnifiedStore } from '../../store/useUnifiedStore';
import { ApagLogo } from '../common/ApagLogo';

interface SidebarProps {
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  isMobileOpen: boolean;
  onCloseMobile: () => void;
}

interface NavSubItem {
  to: string;
  label: string;
  icon: LucideIcon;
  badge?: string;
  isAlertBadge?: boolean;
}

export const Sidebar: React.FC<SidebarProps> = ({
  isCollapsed,
  onToggleCollapse,
  isMobileOpen,
  onCloseMobile,
}) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [showAccountMenu, setShowAccountMenu] = useState(false);
  const accountMenuRef = useRef<HTMLDivElement>(null);

  const submissions = useUnifiedStore((s) => s.submissions);
  const collectionRounds = useUnifiedStore((s) => s.collectionRounds);
  const chatMessages = useUnifiedStore((s) => s.chatMessages);
  const notifications = useUnifiedStore((s) => s.notifications);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (accountMenuRef.current && !accountMenuRef.current.contains(e.target as Node)) {
        setShowAccountMenu(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const unreadNotifCount = notifications.filter(
    (n) =>
      !n.isRead &&
      (n.targetAudience === 'ALL' ||
        n.recipientUsername === user?.username ||
        n.recipientUsername === user?.studentId)
  ).length;
  const pendingAdvisorForms = submissions.filter((s) => s.currentStep === 'CHO_CVHT').length;
  const pendingFacultyForms = submissions.filter((s) => s.currentStep === 'CHO_KHOA').length;
  const activeRoundsCount = collectionRounds.filter((r) => r.isActive).length;
  const unreadStudentChat = chatMessages.filter(
    (m) => !m.isRead && m.senderRole !== user?.role
  ).length;

  const handleLogout = () => {
    setShowAccountMenu(false);
    onCloseMobile();
    logout();
    navigate('/login');
  };

  const studentItems: NavSubItem[] = [
    { to: '/student/dashboard', label: 'Tổng quan kết quả', icon: LayoutDashboard },
    { to: '/student/grades', label: 'Bảng điểm & Kết quả', icon: Award },
    { to: '/student/progress', label: 'Tiến độ tích lũy', icon: TrendingUp },
    { to: '/student/curriculum', label: 'Chương trình đào tạo', icon: Layers },
    { to: '/student/learning-path', label: 'Lập kế hoạch cá nhân', icon: Compass },
    { to: '/student/timetable', label: 'Thời khóa biểu & Lịch', icon: Calendar },
    { to: '/student/alerts', label: 'Cảnh báo học vụ', icon: FileText },
    { to: '/student/training-scores', label: 'Điểm rèn luyện', icon: Award },
    { to: '/student/forms', label: 'Biểu mẫu & Nộp đơn', icon: FileText },
    { to: '/student/collections', label: 'Đợt thu hồ sơ', badge: activeRoundsCount > 0 ? String(activeRoundsCount) : undefined, icon: FolderUp },
    { to: '/student/directory', label: 'Danh bạ Khoa', icon: Contact },
    { to: '/student/ai-assistant', label: 'Trợ lý học thuật AI', icon: Sparkles },
  ];

  const advisorItems: NavSubItem[] = [
    { to: '/advisor/dashboard', label: 'Bàn làm việc Cố vấn', icon: LayoutDashboard },
    { to: '/advisor/notifications', label: 'Thông báo lớp học', icon: Bell },
    { to: '/advisor/students', label: 'Sinh viên phụ trách', icon: Users },
    { to: '/advisor/student-detail', label: 'Chi tiết hồ sơ SV', icon: UserIcon },
    { to: '/advisor/alerts', label: 'Radar cảnh báo sớm', icon: FileText },
    { to: '/advisor/forms', label: 'Duyệt đơn & Điểm RL', badge: pendingAdvisorForms > 0 ? String(pendingAdvisorForms) : undefined, isAlertBadge: pendingAdvisorForms > 0, icon: FileText },
    { to: '/advisor/collections', label: 'Đợt thu hồ sơ lớp', icon: FolderUp },
    { to: '/advisor/messages', label: 'Tin nhắn sinh viên', badge: unreadStudentChat > 0 ? String(unreadStudentChat) : undefined, icon: MessageSquare },
    { to: '/advisor/directory', label: 'Danh bạ Khoa', icon: Contact },
    { to: '/advisor/progress', label: 'Giám sát tích lũy', icon: TrendingUp },
    { to: '/advisor/learning-paths', label: 'Phê duyệt lộ trình', icon: Compass },
    { to: '/advisor/reports', label: 'Báo cáo học vụ', icon: FileBarChart },
    { to: '/advisor/ai-assistant', label: 'Trợ lý học thuật AI', icon: Sparkles },
  ];

  const adminItems: NavSubItem[] = [
    { to: '/admin/dashboard', label: 'Bàn làm việc Quản trị', icon: LayoutDashboard },
    { to: '/admin/students', label: 'CSDL Sinh viên', icon: Users },
    { to: '/admin/courses', label: 'Danh mục học phần', icon: BookOpen },
    { to: '/admin/curriculum', label: 'Khung chương trình ĐT', icon: Layers },
    { to: '/admin/regulations', label: 'Văn bản quy định', icon: FileText },
    { to: '/admin/knowledge-base', label: 'Cơ sở tri thức RAG', icon: BookOpen },
    { to: '/admin/forms', label: 'Biểu mẫu & Duyệt đơn', badge: pendingFacultyForms > 0 ? String(pendingFacultyForms) : undefined, isAlertBadge: pendingFacultyForms > 0, icon: FileText },
    { to: '/admin/collections', label: 'Đợt thu hồ sơ', icon: FolderUp },
    { to: '/admin/communications', label: 'Thông báo & Danh bạ', icon: Bell },
    { to: '/admin/messages-training', label: 'Tin nhắn & Điểm RL', icon: MessageSquare },
    { to: '/admin/users', label: 'Người dùng & Phân quyền', icon: Users },
    { to: '/admin/system', label: 'Tham số & Hệ thống', icon: Sliders },
    { to: '/admin/ai-agent', label: 'Cấu hình AI Agent', icon: Sparkles },
    { to: '/admin/reports', label: 'Báo cáo toàn viện', icon: BarChart3 },
  ];

  let items = studentItems;
  if (user?.role === 'advisor') items = advisorItems;
  else if (user?.role === 'admin') items = adminItems;

  const dashboardPath =
    user?.role === 'advisor'
      ? '/advisor/dashboard'
      : user?.role === 'admin'
        ? '/admin/dashboard'
        : '/student/dashboard';

  const profilePath =
    user?.role === 'student'
      ? '/student/profile'
      : user?.role === 'advisor'
        ? '/advisor/settings'
        : '/admin/settings';

  const settingsPath =
    user?.role === 'student'
      ? '/student/settings'
      : user?.role === 'advisor'
        ? '/advisor/settings'
        : '/admin/settings';

  const displayName = user?.fullName || user?.name || user?.username || 'Người dùng';
  const roleLabel =
    user?.role === 'admin'
      ? 'Quản trị viên'
      : user?.role === 'advisor'
        ? 'Cố vấn học tập'
        : 'Sinh viên';
  const initialLetter = displayName.trim().charAt(0).toUpperCase() || 'A';

  return (
    <>
      {isMobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/35 backdrop-blur-[1px] lg:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        id="appSidebar"
        className={`fixed top-3 bottom-3 left-3 z-50 flex flex-col bg-white border border-slate-200 shadow-[0_6px_24px_rgba(27,37,89,0.08)] transition-all duration-200 select-none ${
          isCollapsed ? 'w-[64px] rounded-[32px]' : 'w-[248px] rounded-[24px]'
        } ${isMobileOpen ? 'translate-x-0' : '-translate-x-[120%] lg:translate-x-0'}`}
      >
        {/* Top Header: Centered Large APAG Logo + Right Toggle */}
        <div className="relative h-16 shrink-0 flex items-center justify-center px-3 border-b border-slate-100">
          {!isCollapsed && (
            <NavLink
              to={dashboardPath}
              onClick={onCloseMobile}
              className="inline-flex items-center justify-center pr-8"
            >
              <ApagLogo className="text-[42px] font-black tracking-tight" />
            </NavLink>
          )}
          <button
            type="button"
            onClick={onToggleCollapse}
            title={isCollapsed ? 'Mở rộng menu' : 'Thu gọn menu'}
            aria-label={isCollapsed ? 'Mở rộng menu' : 'Thu gọn menu'}
            className={`${
              isCollapsed ? '' : 'absolute right-2.5 top-1/2 -translate-y-1/2'
            } w-9 h-9 rounded-xl inline-flex items-center justify-center text-slate-600 hover:text-brand-navy hover:bg-brand-navyLight transition-colors cursor-pointer`}
          >
            <Menu size={18} />
          </button>
        </div>

        {/* Navigation Items (Evenly distributed to avoid awkward bottom gap) */}
        <nav className="flex-1 overflow-y-auto overflow-x-hidden py-2.5 px-2.5 flex flex-col justify-between gap-0.5">
          {items.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={onCloseMobile}
                title={item.label}
                className={({ isActive }) =>
                  isCollapsed
                    ? `relative mx-auto w-10 h-10 rounded-full flex items-center justify-center transition-colors ${
                        isActive
                          ? 'bg-brand-navyLight text-brand-navy shadow-xs ring-1 ring-brand-navy/20'
                          : 'text-slate-500 hover:bg-slate-100 hover:text-brand-navy'
                      }`
                    : `relative flex items-center gap-3 px-3.5 py-2 rounded-xl text-[13px] transition-colors ${
                        isActive
                          ? 'bg-brand-navyLight text-brand-navy font-bold border border-brand-navy/15'
                          : 'text-slate-600 font-medium hover:bg-slate-50 hover:text-brand-navy border border-transparent'
                      }`
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <span
                        className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-5 rounded-r-full bg-brand-navy"
                        aria-hidden="true"
                      />
                    )}
                    <Icon size={17} strokeWidth={1.85} className="shrink-0" />
                    {!isCollapsed && (
                      <>
                        <span className="flex-1 truncate">{item.label}</span>
                        {item.badge && (
                          <span
                            className={`px-1.5 py-0.5 rounded-full text-[11px] font-bold leading-none tabular-nums ${
                              item.isAlertBadge
                                ? 'bg-brand-red text-white'
                                : 'bg-brand-navy text-white'
                            }`}
                          >
                            {item.badge}
                          </span>
                        )}
                      </>
                    )}
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* Bottom Account Menu & Logout Dock */}
        <div
          ref={accountMenuRef}
          className={`relative shrink-0 border-t border-slate-100 p-2.5 flex flex-col gap-2 ${
            isCollapsed ? 'items-center' : ''
          }`}
        >
          {showAccountMenu && (
            <div
              className={`absolute bottom-full mb-2 z-50 rounded-2xl border border-slate-200 bg-white shadow-modal p-1.5 flex flex-col gap-0.5 ${
                isCollapsed ? 'left-0 w-52' : 'left-2.5 right-2.5'
              }`}
            >
              <NavLink
                to={profilePath}
                onClick={() => {
                  setShowAccountMenu(false);
                  onCloseMobile();
                }}
                className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-slate-700 hover:bg-brand-navyLight hover:text-brand-navy transition-colors"
              >
                <UserIcon size={14} />
                <span>Hồ sơ cá nhân</span>
              </NavLink>
              <NavLink
                to={settingsPath}
                onClick={() => {
                  setShowAccountMenu(false);
                  onCloseMobile();
                }}
                className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-slate-700 hover:bg-brand-navyLight hover:text-brand-navy transition-colors"
              >
                <KeyRound size={14} />
                <span>Đổi mật khẩu</span>
              </NavLink>
              <NavLink
                to={settingsPath}
                onClick={() => {
                  setShowAccountMenu(false);
                  onCloseMobile();
                }}
                className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-slate-700 hover:bg-brand-navyLight hover:text-brand-navy transition-colors"
              >
                <Settings size={14} />
                <span>Cài đặt hệ thống</span>
              </NavLink>
            </div>
          )}

          {isCollapsed ? (
            <>
              <button
                type="button"
                onClick={() => setShowAccountMenu((prev) => !prev)}
                title={`${displayName} · ${roleLabel}`}
                className="w-9 h-9 rounded-full bg-brand-navyLight text-brand-navy font-bold text-xs flex items-center justify-center border border-brand-navy/15 hover:ring-2 hover:ring-brand-navy/20 cursor-pointer"
              >
                {initialLetter}
              </button>
              <button
                type="button"
                onClick={handleLogout}
                title="Đăng xuất"
                aria-label="Đăng xuất"
                className="w-10 h-10 rounded-full bg-brand-redLight text-brand-red border border-red-200 hover:bg-red-100 flex items-center justify-center transition-colors cursor-pointer"
              >
                <LogOut size={16} />
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => setShowAccountMenu((prev) => !prev)}
                className="w-full flex items-center justify-between gap-2 px-2 py-1.5 rounded-xl hover:bg-slate-50 transition-colors cursor-pointer text-left"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-8 h-8 rounded-full bg-brand-navyLight text-brand-navy font-bold text-xs flex items-center justify-center border border-brand-navy/15 shrink-0">
                    {initialLetter}
                  </div>
                  <div className="min-w-0 leading-tight">
                    <div className="text-xs font-bold text-slate-900 truncate">{displayName}</div>
                    <div className="text-[11px] text-slate-500 truncate">{roleLabel}</div>
                  </div>
                </div>
                <ChevronUp
                  size={15}
                  className={`text-slate-400 shrink-0 transition-transform ${
                    showAccountMenu ? 'rotate-180' : ''
                  }`}
                />
              </button>
              <button
                type="button"
                onClick={handleLogout}
                className="w-full h-9 rounded-xl bg-brand-redLight text-brand-red border border-red-200 hover:bg-red-100 text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <LogOut size={14} />
                <span>Đăng xuất</span>
              </button>
            </>
          )}
        </div>
      </aside>
    </>
  );
};
