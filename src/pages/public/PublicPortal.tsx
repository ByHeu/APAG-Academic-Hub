// ==========================================================================
// APAG-SIS-Unified | Cổng Học Vụ & Biểu Mẫu Công Khai (bieu-mau-2026 UI)
// ==========================================================================

import React, { useMemo, useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Bell,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  Contact,
  Download,
  FileText,
  FolderOpen,
  Globe,
  Home,
  LogIn,
  Mail,
  MapPin,
  Megaphone,
  Menu,
  Phone,
  Search,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import { FORM_GROUPS } from '../../data/formsCatalog';
import { useUnifiedStore } from '../../store/useUnifiedStore';
import { useAuth } from '../../context/AuthContext';
import { ApagLogo } from '../../components/common/ApagLogo';
import { SharedDirectory } from '../shared/Directory';
import { formatVietnamDateTime } from '../../utils/vietnamTime';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  EmptyState,
  Input,
  Select,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui';

const GROUP_SHORT_LABELS: Record<string, string> = {
  A: 'Nhóm A · Học phần & Lớp học',
  B: 'Nhóm B · Miễn giảm & Chuẩn đầu ra',
  C: 'Nhóm C · Đồ án & Khóa luận',
  D: 'Nhóm D · Thủ tục sinh viên',
  E: 'Nhóm E · Tiến độ & Song bằng',
  G: 'Nhóm G · Xét tốt nghiệp',
  H: 'Nhóm H · Cấp văn bằng & Bản sao',
};

const PRIORITY_FORM_CODES = ['BM-A.01', 'BM-A.05', 'BM-B.01', 'BM-E.13'];

export const PublicPortalLayout: React.FC = () => {
  const { user } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const dashboardTarget =
    user?.role === 'admin'
      ? '/admin/dashboard'
      : user?.role === 'advisor'
        ? '/advisor/dashboard'
        : '/student/dashboard';

  const navItems = [
    { to: '/portal', label: 'Trang chủ', icon: Home, end: true },
    { to: '/portal/forms', label: '48 Biểu mẫu', icon: FileText, end: false },
    { to: '/portal/collections', label: 'Đợt thu hồ sơ', icon: FolderOpen, end: false },
    { to: '/portal/announcements', label: 'Bảng tin', icon: Megaphone, end: false },
    { to: '/portal/directory', label: 'Danh bạ', icon: Contact, end: false },
  ];

  return (
    <div className="min-h-screen bg-surface-canvas flex flex-col">
      {/* Top Dual-Color Institutional Accent Bar */}
      <div className="h-1 w-full flex shrink-0" aria-hidden="true">
        <span className="w-3/4 bg-brand-navy" />
        <span className="w-1/4 bg-brand-red" />
      </div>

      {/* Sticky Institutional Header (bieu-mau-2026 style) */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 w-full">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 gap-3">
            {/* Brand Identity */}
            <Link
              to="/portal"
              className="flex items-center gap-2.5 min-w-0 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-navy"
            >
              <ApagLogo size="md" />
              <div className="border-l border-slate-200 pl-2.5 min-w-0">
                <span className="block text-[11px] sm:text-xs font-bold text-brand-red truncate leading-tight">
                  Học viện Hành chính &amp; Quản trị công
                </span>
                <span className="block text-xs sm:text-sm font-extrabold text-brand-navy truncate leading-tight">
                  Khoa KHLN - NN - TH
                </span>
              </div>
            </Link>

            {/* Desktop Navigation */}
            <nav aria-label="Điều hướng cổng học vụ" className="hidden lg:flex items-center gap-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    className={({ isActive }) =>
                      `inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold transition-colors whitespace-nowrap ${
                        isActive
                          ? 'bg-brand-navy text-white'
                          : 'text-slate-700 hover:bg-brand-navyLight hover:text-brand-navy'
                      }`
                    }
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}
            </nav>

            {/* Right Actions */}
            <div className="flex items-center gap-2 shrink-0">
              {user ? (
                <Link to={dashboardTarget}>
                  <Button size="sm" className="text-xs font-bold">
                    <span>Vào không gian làm việc</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Button>
                </Link>
              ) : (
                <Link to="/login">
                  <Button size="sm" className="text-xs font-bold">
                    <LogIn className="w-3.5 h-3.5" aria-hidden="true" />
                    <span className="hidden sm:inline">Đăng nhập Cổng SV</span>
                    <span className="sm:hidden">Đăng nhập</span>
                  </Button>
                </Link>
              )}

              <button
                type="button"
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                aria-label={mobileMenuOpen ? 'Đóng menu' : 'Mở menu'}
                className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-brand-navyLight hover:text-brand-navy cursor-pointer"
              >
                {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Mobile Drawer */}
          {mobileMenuOpen && (
            <nav
              aria-label="Menu di động"
              className="lg:hidden py-3 border-t border-slate-200 flex flex-col gap-1"
            >
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    onClick={() => setMobileMenuOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-2 px-3 py-2.5 rounded-lg text-xs font-bold transition-colors ${
                        isActive
                          ? 'bg-brand-navy text-white'
                          : 'text-slate-700 hover:bg-brand-navyLight hover:text-brand-navy'
                      }`
                    }
                  >
                    <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}
            </nav>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-5 sm:py-7">
        <Outlet />
      </main>

      {/* Institutional Footer */}
      <footer className="mt-10 border-t border-slate-200 bg-white text-xs text-slate-600">
        <div className="h-[3px] w-full flex" aria-hidden="true">
          <span className="w-3/4 bg-brand-navy" />
          <span className="w-1/4 bg-brand-red" />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-9">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-10">
            <div className="lg:col-span-5 flex flex-col gap-3">
              <h2 className="text-xs font-extrabold uppercase tracking-wider text-brand-navy flex items-center gap-2">
                <Building2 className="w-4 h-4 text-brand-red shrink-0" aria-hidden="true" />
                <span>Văn phòng Khoa &amp; Tiếp sinh viên</span>
              </h2>
              <div className="flex flex-col gap-2.5 text-xs text-slate-600">
                <div className="flex items-start gap-2.5">
                  <span className="w-6 h-6 rounded-md bg-brand-navyLight text-brand-navy inline-flex items-center justify-center shrink-0 mt-0.5">
                    <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                  </span>
                  <span className="leading-relaxed">
                    Phòng 904, Tầng 9, Nhà 23 tầng, Số 77 Nguyễn Chí Thanh, Đống Đa, Hà Nội
                  </span>
                </div>
                <div className="flex items-center gap-2.5 tabular-nums">
                  <span className="w-6 h-6 rounded-md bg-brand-navyLight text-brand-navy inline-flex items-center justify-center shrink-0">
                    <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                  </span>
                  <span>Thứ 2 - Thứ 6: 08:00 - 11:30 | 13:30 - 17:00</span>
                </div>
                <div className="flex items-center gap-2.5 tabular-nums">
                  <span className="w-6 h-6 rounded-md bg-brand-navyLight text-brand-navy inline-flex items-center justify-center shrink-0">
                    <Phone className="w-3.5 h-3.5" aria-hidden="true" />
                  </span>
                  <span>(024) 3834 3223</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <span className="w-6 h-6 rounded-md bg-brand-navyLight text-brand-navy inline-flex items-center justify-center shrink-0">
                    <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                  </span>
                  <a href="mailto:khoakhlnnnth@apag.edu.vn" className="font-semibold text-brand-navy hover:underline">
                    khoakhlnnnth@apag.edu.vn
                  </a>
                </div>
              </div>
            </div>

            <div className="lg:col-span-3 flex flex-col gap-3">
              <h2 className="text-xs font-extrabold uppercase tracking-wider text-brand-navy">
                Điều hướng nhanh
              </h2>
              <nav aria-label="Liên kết chân trang" className="flex flex-col gap-2 text-xs">
                <Link to="/portal/forms" className="font-medium text-slate-700 hover:text-brand-navy hover:underline">
                  48 Biểu mẫu học vụ
                </Link>
                <Link to="/portal/collections" className="font-medium text-slate-700 hover:text-brand-navy hover:underline">
                  Đợt thu hồ sơ
                </Link>
                <Link to="/portal/announcements" className="font-medium text-slate-700 hover:text-brand-navy hover:underline">
                  Bảng tin học vụ
                </Link>
                <Link to="/portal/directory" className="font-medium text-slate-700 hover:text-brand-navy hover:underline">
                  Danh bạ Cố vấn
                </Link>
              </nav>
            </div>

            <div className="lg:col-span-4 flex flex-col items-center justify-center text-center gap-2">
              <ApagLogo className="text-4xl font-black tracking-tight" />
              <div className="w-10 h-1 rounded-full bg-brand-red my-0.5" aria-hidden="true" />
              <span className="text-sm font-extrabold text-brand-navy tracking-wide">
                Khoa KHLN - NN - TH
              </span>
              <span className="text-xs text-slate-500">
                Học viện Hành chính và Quản trị công
              </span>
            </div>
          </div>
        </div>

        <div className="border-t border-slate-200 bg-surface-canvas/70 py-3.5">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-2 text-slate-500">
            <span>© 2026 Khoa Khoa học Liên ngành - Ngoại ngữ - Tin học (APAG).</span>
            <span>Học viện Hành chính và Quản trị công</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export const PublicHomePage: React.FC = () => {
  const navigate = useNavigate();
  const forms = useUnifiedStore((s) => s.formsCatalog);
  const collectionRounds = useUnifiedStore((s) => s.collectionRounds);
  const announcements = useUnifiedStore((s) => s.announcements);
  const [quickQuery, setQuickQuery] = useState('');
  const [activeTab, setActiveTab] = useState('forms');

  const activeForms = useMemo(() => forms.filter((f) => f.isActive), [forms]);
  const openRounds = useMemo(() => collectionRounds.filter((r) => r.isActive), [collectionRounds]);
  const publicAnnouncements = useMemo(
    () =>
      announcements.filter(
        (a) => a.isPublished && (a.targetAudience === 'ALL' || a.targetAudience === 'STUDENTS')
      ),
    [announcements]
  );

  const popularForms = useMemo(() => {
    const byCode = new Map(activeForms.map((f) => [f.code.toUpperCase(), f]));
    const picked = PRIORITY_FORM_CODES.map((c) => byCode.get(c)).filter(Boolean);
    return picked.length > 0 ? picked : activeForms.slice(0, 4);
  }, [activeForms]);

  return (
    <div className="flex flex-col gap-5">
      {/* Banner Học viện (Hiển thị trọn vẹn tỷ lệ gốc, không cắt chữ) */}
      <section className="flex flex-col gap-3">
        <div className="w-full rounded-xl overflow-hidden bg-brand-navy border border-slate-200">
          <img
            src="/asset/banner.webp"
            alt="Khoa Khoa học Liên ngành - Ngoại ngữ - Tin học | Học viện Hành chính và Quản trị công"
            width={1600}
            height={667}
            loading="eager"
            className="w-full h-auto block object-contain"
            onError={(e) => {
              const img = e.currentTarget;
              if (img.src.endsWith('/asset/banner.png')) return;
              img.src = '/asset/banner.png';
            }}
          />
        </div>
      </section>

      {/* Bento Grid 12 Cột: 8/12 Trung tâm Học vụ (Chia Tab) + 4/12 Cố vấn & Số liệu */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <Card className="lg:col-span-8 p-5 flex flex-col gap-4">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col gap-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-3">
              <h2 className="text-base sm:text-lg font-bold text-slate-900">
                Trung tâm Học vụ Trực tuyến
              </h2>
              <TabsList className="self-start sm:self-auto">
                <TabsTrigger value="forms">
                  <FileText className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Biểu mẫu ({activeForms.length})</span>
                </TabsTrigger>
                <TabsTrigger value="collections">
                  <FolderOpen className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Đợt thu ({openRounds.length})</span>
                </TabsTrigger>
                <TabsTrigger value="announcements">
                  <Megaphone className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Bảng tin ({publicAnnouncements.length})</span>
                </TabsTrigger>
              </TabsList>
            </div>

            <TabsContent value="forms" className="flex-1 flex flex-col justify-between gap-4">
              <div className="flex flex-col gap-3.5">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    navigate(
                      quickQuery.trim()
                        ? `/portal/forms?q=${encodeURIComponent(quickQuery.trim())}`
                        : '/portal/forms'
                    );
                  }}
                  className="flex flex-col sm:flex-row gap-2"
                >
                  <div className="relative flex-1">
                    <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                    <Input
                      type="search"
                      value={quickQuery}
                      onChange={(e) => setQuickQuery(e.target.value)}
                      aria-label="Tìm nhanh biểu mẫu theo tên hoặc mã"
                      placeholder="Nhập mã hoặc tên biểu mẫu (VD: BM-A.01, học phần, chuyển lớp)..."
                      className="pl-9"
                    />
                  </div>
                  <Button type="submit" className="shrink-0 font-bold">
                    Tìm kiếm
                  </Button>
                </form>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {popularForms.map((form) => (
                    <a
                      key={form!.code}
                      href={`/template/${encodeURIComponent(form!.fileName)}`}
                      download={form!.fileName}
                      className="p-3 rounded-lg bg-surface-canvas hover:bg-brand-navyLight border border-slate-200 hover:border-brand-navy/40 transition-colors group flex items-start justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <span className="text-xs font-bold text-brand-navy font-mono tabular-nums">
                          {form!.code}
                        </span>
                        <p className="text-xs font-semibold text-slate-900 group-hover:text-brand-navy line-clamp-1 mt-0.5">
                          {form!.title}
                        </p>
                        <span className="text-xs text-slate-600 block mt-0.5">
                          {GROUP_SHORT_LABELS[form!.group] || `Nhóm ${form!.group}`}
                        </span>
                      </div>
                      <Download className="w-3.5 h-3.5 text-slate-500 group-hover:text-brand-navy mt-1 shrink-0" aria-hidden="true" />
                    </a>
                  ))}
                </div>
              </div>

              <div className="pt-3 border-t border-slate-200 flex items-center justify-between gap-3">
                <span className="text-xs text-slate-600">Tải mẫu DOCX chuẩn hoặc nộp trực tuyến sau khi đăng nhập.</span>
                <Link to="/portal/forms" className="text-xs font-bold text-brand-navy hover:text-brand-red whitespace-nowrap inline-flex items-center gap-1">
                  <span>Xem tất cả {activeForms.length} mẫu</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </Link>
              </div>
            </TabsContent>

            <TabsContent value="collections" className="flex-1 flex flex-col justify-between gap-4">
              {openRounds.length === 0 ? (
                <EmptyState
                  icon={<FolderOpen className="w-8 h-8" />}
                  title="Hiện chưa có đợt thu hồ sơ nào đang mở"
                />
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {openRounds.slice(0, 4).map((r) => (
                    <div key={r.id} className="p-4 rounded-lg border border-slate-200 bg-surface-canvas flex flex-col justify-between gap-3">
                      <div className="flex flex-col gap-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <Badge variant="success">Đang mở</Badge>
                          <span className="text-xs font-semibold text-slate-600 tabular-nums">
                            {r.targetClasses.length > 0 ? `Lớp ${r.targetClasses.join(', ')}` : 'Toàn Khoa'}
                          </span>
                        </div>
                        <h3 className="text-sm font-bold text-slate-900 leading-snug">{r.title}</h3>
                        <p className="text-xs text-slate-600 flex items-center gap-1.5 tabular-nums">
                          <Clock className="w-3.5 h-3.5 text-brand-red shrink-0" aria-hidden="true" />
                          <span>Hạn nộp: {formatVietnamDateTime(r.endsAt)}</span>
                        </p>
                      </div>
                      <Link to="/login">
                        <Button size="sm" className="w-full font-bold">
                          Đăng nhập để nộp
                        </Button>
                      </Link>
                    </div>
                  ))}
                </div>
              )}
              <div className="pt-3 border-t border-slate-200 flex justify-end">
                <Link to="/portal/collections" className="text-xs font-bold text-brand-navy hover:text-brand-red inline-flex items-center gap-1">
                  <span>Xem toàn bộ đợt thu</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </Link>
              </div>
            </TabsContent>

            <TabsContent value="announcements" className="flex-1 flex flex-col justify-between gap-4">
              {publicAnnouncements.length === 0 ? (
                <EmptyState
                  icon={<Megaphone className="w-8 h-8" />}
                  title="Chưa có thông báo học vụ mới"
                />
              ) : (
                <div className="flex flex-col divide-y divide-slate-200 border border-slate-200 rounded-lg bg-white">
                  {publicAnnouncements.slice(0, 4).map((ann) => (
                    <Link
                      key={ann.id}
                      to="/portal/announcements"
                      className="p-3.5 hover:bg-surface-canvas transition-colors flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0 flex flex-col gap-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          {ann.isUrgent && <Badge variant="danger">Khẩn</Badge>}
                          {ann.isFacultyBadge && <Badge variant="default">Văn phòng Khoa</Badge>}
                          <span className="text-xs text-slate-500 tabular-nums">
                            {formatVietnamDateTime(ann.createdAt)}
                          </span>
                        </div>
                        <h4 className="text-sm font-bold text-slate-900 line-clamp-1">{ann.title}</h4>
                      </div>
                      <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
                    </Link>
                  ))}
                </div>
              )}
              <div className="pt-3 border-t border-slate-200 flex justify-end">
                <Link to="/portal/announcements" className="text-xs font-bold text-brand-navy hover:text-brand-red inline-flex items-center gap-1">
                  <span>Xem toàn bộ bảng tin</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </Link>
              </div>
            </TabsContent>
          </Tabs>
        </Card>

        <Card className="lg:col-span-4 p-5 flex flex-col justify-between gap-5">
          <div className="flex flex-col gap-4">
            <div>
              <h2 className="text-base sm:text-lg font-bold text-slate-900">
                Cố vấn &amp; Trợ lý AI APAG
              </h2>
              <p className="text-xs text-slate-600 mt-1">
                Theo dõi GPA, cảnh báo sớm QĐ 458 và hỏi đáp quy chế đào tạo.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2 py-3 bg-surface-canvas rounded-xl border border-slate-200 text-center">
              <div className="px-1">
                <span className="block text-lg font-extrabold text-brand-navy tabular-nums">{activeForms.length}</span>
                <span className="text-xs text-slate-600 font-medium">Biểu mẫu</span>
              </div>
              <div className="border-x border-slate-200 px-1">
                <span className="block text-lg font-extrabold text-brand-red tabular-nums">{openRounds.length}</span>
                <span className="text-xs text-slate-600 font-medium">Đợt thu</span>
              </div>
              <div className="px-1">
                <span className="block text-lg font-extrabold text-emerald-700 tabular-nums">{publicAnnouncements.length}</span>
                <span className="text-xs text-slate-600 font-medium">Thông báo</span>
              </div>
            </div>

            <div className="flex flex-col gap-2 text-xs text-slate-700">
              <p className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />
                <span>Trợ lý AI tra cứu Quy chế QĐ 458</span>
              </p>
              <p className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />
                <span>Nhắn tin 1-1 với Cố vấn học tập</span>
              </p>
              <p className="flex items-center gap-2">
                <Globe className="w-4 h-4 text-brand-navy shrink-0" aria-hidden="true" />
                <span>Theo dõi lộ trình tín chỉ &amp; điểm RL</span>
              </p>
            </div>
          </div>

          <div className="pt-3.5 border-t border-slate-200 flex flex-col gap-2">
            <Link to="/login">
              <Button className="w-full font-bold">
                <LogIn className="w-4 h-4" aria-hidden="true" />
                <span>Vào Cổng Sinh viên / CVHT</span>
              </Button>
            </Link>
            <Link to="/portal/directory">
              <Button
                variant="outline"
                className="w-full bg-surface-canvas border-slate-200 hover:bg-brand-navyLight hover:border-brand-navy/30 text-slate-800 hover:text-brand-navy"
              >
                <Users className="w-4 h-4 text-brand-navy" aria-hidden="true" />
                <span>Danh bạ Cố vấn học tập</span>
              </Button>
            </Link>
          </div>
        </Card>
      </section>
    </div>
  );
};

export const PublicFormsPage: React.FC = () => {
  const forms = useUnifiedStore((s) => s.formsCatalog);
  const [group, setGroup] = useState('ALL');
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return forms.filter(
      (f) =>
        f.isActive &&
        (group === 'ALL' || f.group === group) &&
        (!q || f.code.toLowerCase().includes(q) || f.title.toLowerCase().includes(q))
    );
  }, [forms, group, search]);

  return (
    <div className="flex flex-col gap-5">
      <Card className="p-4">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
            <Input
              placeholder="Tìm mã hoặc tên biểu mẫu (VD: BM-A.01, khóa luận, bảng điểm)..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
          <Select
            className="sm:w-72"
            value={group}
            onChange={(e) => setGroup(e.target.value)}
            aria-label="Lọc theo nhóm biểu mẫu"
          >
            {FORM_GROUPS.map((g) => (
              <option key={g.id} value={g.id}>
                {g.label}
              </option>
            ))}
          </Select>
        </div>
      </Card>

      <Card className="overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={<FileText className="w-8 h-8" />}
              title="Không tìm thấy biểu mẫu phù hợp"
              description="Thử thay đổi từ khóa hoặc chọn lại nhóm biểu mẫu."
            />
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Mã mẫu</TableHead>
                <TableHead>Tên biểu mẫu học vụ</TableHead>
                <TableHead className="text-right">Tải mẫu</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((f) => (
                <TableRow key={f.code}>
                  <TableCell className="font-mono font-bold text-brand-navy tabular-nums whitespace-nowrap">
                    {f.code}
                  </TableCell>
                  <TableCell className="font-medium text-slate-900">{f.title}</TableCell>
                  <TableCell className="text-right">
                    <a
                      href={`/template/${encodeURIComponent(f.fileName)}`}
                      download={f.fileName}
                    >
                      <Button variant="outline" size="sm">
                        <Download className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Tải .docx</span>
                      </Button>
                    </a>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </Card>
    </div>
  );
};

export const PublicCollectionsPage: React.FC = () => {
  const collectionRounds = useUnifiedStore((s) => s.collectionRounds);
  const openRounds = collectionRounds.filter((r) => r.isActive);

  return (
    <div className="flex flex-col gap-5">
      <Card>
        <CardHeader>
          <CardTitle>Đợt thu hồ sơ tập trung đang mở</CardTitle>
          <CardDescription>
            Sinh viên đăng nhập Cổng Sinh viên để tải lên tệp hồ sơ đúng thời hạn quy định.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {openRounds.length === 0 ? (
            <EmptyState
              icon={<FolderOpen className="w-8 h-8" />}
              title="Hiện không có đợt thu hồ sơ nào đang mở"
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {openRounds.map((r) => (
                <Card key={r.id} className="p-4 flex flex-col justify-between gap-3 bg-surface-canvas">
                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <Badge variant="success">Đang mở</Badge>
                      <span className="text-xs font-semibold text-slate-600 tabular-nums">
                        {r.targetClasses.length > 0 ? `Lớp ${r.targetClasses.join(', ')}` : 'Toàn Khoa'}
                      </span>
                    </div>
                    <h3 className="text-sm font-bold text-slate-900">{r.title}</h3>
                    <p className="text-xs text-slate-600 leading-relaxed">{r.description}</p>
                    <p className="text-xs text-slate-700 tabular-nums">
                      Hạn nộp: <strong>{formatVietnamDateTime(r.endsAt)}</strong>
                    </p>
                  </div>
                  <Link to="/login">
                    <Button size="sm" className="w-full font-bold">
                      Đăng nhập để nộp hồ sơ
                    </Button>
                  </Link>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export const PublicAnnouncementsPage: React.FC = () => {
  const announcements = useUnifiedStore((s) => s.announcements);
  const publicItems = announcements.filter(
    (a) => a.isPublished && (a.targetAudience === 'ALL' || a.targetAudience === 'STUDENTS')
  );

  return (
    <div className="flex flex-col gap-4">
      {publicItems.length === 0 ? (
        <EmptyState
          icon={<Bell className="w-8 h-8" />}
          title="Chưa có thông báo công khai"
        />
      ) : (
        publicItems.map((a) => (
          <Card key={a.id} className="p-5 flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-2">
                {a.isUrgent && <Badge variant="danger">Khẩn cấp</Badge>}
                {a.isFacultyBadge && <Badge variant="default">Văn phòng Khoa</Badge>}
              </div>
              <span className="text-xs text-slate-500 tabular-nums">
                {formatVietnamDateTime(a.createdAt)}
              </span>
            </div>
            <h2 className="text-base font-bold text-slate-900">{a.title}</h2>
            <p className="text-sm text-slate-600 leading-relaxed">{a.content}</p>
          </Card>
        ))
      )}
    </div>
  );
};

export const PublicDirectoryPage: React.FC = () => <SharedDirectory />;
