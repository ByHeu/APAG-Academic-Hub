// ==========================================================================
// APAG Top Navbar Component (Unified App Shell - Height: 56px)
// Minimalist Design System: F-Shape start, Ctrl+K Command Bar, Essential Tools
// ==========================================================================

import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Menu, 
  Search, 
  Bell, 
  Globe
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useUnifiedStore } from '../../store/useUnifiedStore';
import { CommandBar } from '../common/CommandBar';

interface NavbarProps {
  onToggleMobileSidebar: () => void;
  pageTitle?: string;
  isCollapsed?: boolean;
  onToggleCollapse?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ 
  onToggleMobileSidebar, 
  pageTitle = 'Tổng quan học tập',
  isCollapsed = false,
  onToggleCollapse
}) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [showNotif, setShowNotif] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [isCommandBarOpen, setIsCommandBarOpen] = useState(false);
  
  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  const handleLogout = () => {
    setShowProfile(false);
    logout();
    navigate('/login');
  };

  // Global Ctrl + K listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsCommandBarOpen(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Close dropdowns on click outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setShowNotif(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setShowProfile(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const storeNotifications = useUnifiedStore((s) => s.notifications);
  const markNotificationRead = useUnifiedStore((s) => s.markNotificationRead);
  const notifications = storeNotifications
    .filter(
      (n) =>
        n.targetAudience === 'ALL' ||
        (user?.role === 'student' && (n.targetAudience === 'STUDENTS' || n.recipientUsername === user.username || n.recipientUsername === user.studentId)) ||
        (user?.role === 'advisor' && n.targetAudience === 'ADVISORS') ||
        (user?.role === 'admin' && n.targetAudience === 'FACULTY_ONLY')
    )
    .slice(0, 8)
    .map((n) => ({
      id: n.id,
      title: n.title,
      time: new Date(n.createdAt).toLocaleDateString('vi-VN'),
      link: n.link || (user?.role === 'advisor' ? '/advisor/notifications' : user?.role === 'admin' ? '/admin/communications' : '/student/notifications'),
      type: n.type.includes('REJECTION') ? 'warning' : 'normal',
      isRead: n.isRead,
    }));

  return (
    <>
      <header className="navbar" id="appNavbar">
        {/* Left: Mobile Toggle & Page Title */}
        <div className="navbar-left flex items-center gap-3 min-w-0">
          <button 
            type="button" 
            className="navbar-mobile-toggle" 
            onClick={onToggleMobileSidebar} 
            aria-label="Mở menu"
          >
            <Menu size={18} style={{ display: 'block', margin: 'auto' }} />
          </button>

          <div className="navbar-breadcrumb min-w-0" id="navbarBreadcrumb">
            <span className="breadcrumb-current font-bold text-sm text-brand-navy truncate" id="pageTitleText">
              {pageTitle}
            </span>
          </div>
        </div>

        {/* Right Utilities: Unified Action Cluster */}
        <div className="navbar-right flex items-center gap-2 shrink-0">
          <button
            type="button"
            className="navbar-search-btn inline-flex items-center justify-center md:justify-between gap-2 rounded-xl border border-slate-200 bg-surface-canvas hover:bg-brand-navyLight hover:border-brand-navy/30 px-2.5 md:px-3 h-9 md:w-[240px] text-xs text-slate-600 transition-colors cursor-pointer"
            onClick={() => setIsCommandBarOpen(true)}
            title="Tìm kiếm nhanh (Ctrl + K)"
            aria-label="Tìm kiếm nhanh học phần, sinh viên, quy chế (Ctrl + K)"
          >
            <span className="inline-flex items-center gap-2 min-w-0">
              <Search size={15} className="text-slate-600 shrink-0" aria-hidden="true" />
              <span className="hidden md:inline truncate">Tìm học phần, quy chế...</span>
            </span>
            <kbd className="hidden md:inline-flex items-center rounded border border-slate-300 bg-white px-1.5 py-0.5 font-mono text-[10px] font-semibold text-slate-600">
              Ctrl+K
            </kbd>
          </button>

          <Link
            to="/portal"
            className="inline-flex items-center gap-1.5 h-9 px-2.5 sm:px-3 rounded-xl border border-slate-200 bg-white hover:bg-brand-navyLight hover:text-brand-navy text-xs font-semibold text-slate-700 transition-colors whitespace-nowrap"
            title="Về Cổng công khai"
          >
            <Globe size={15} className="shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">Cổng công khai</span>
          </Link>

          {/* Notification Bell */}
          <div className="navbar-dropdown-wrapper" ref={notifRef}>
            <button 
              type="button" 
              className="navbar-icon-btn rounded-xl" 
              onClick={() => setShowNotif(!showNotif)}
              title="Thông báo học vụ" 
              aria-label="Xem thông báo"
              style={{ position: 'relative' }}
            >
              <Bell size={16} />
              {notifications.some((n) => !n.isRead) && (
                <span 
                  style={{
                    position: 'absolute',
                    top: '6px',
                    right: '6px',
                    width: '7px',
                    height: '7px',
                    backgroundColor: 'var(--brand-red, #C91C23)',
                    borderRadius: '50%',
                    border: '1.5px solid var(--surface)'
                  }}
                ></span>
              )}
            </button>

            {showNotif && (
              <div className="navbar-dropdown" style={{ display: 'block', right: 0, width: '300px' }}>
                <div className="dropdown-header d-flex justify-between items-center" style={{ padding: '10px 12px', borderBottom: '1px solid var(--border)' }}>
                  <span className="font-semibold text-xs text-primary">Thông báo học vụ ({notifications.length})</span>
                  <Link 
                    to={user?.role === 'advisor' ? '/advisor/notifications' : user?.role === 'admin' ? '/admin/communications' : '/student/notifications'} 
                    className="text-xs font-semibold text-brand-navy hover:underline" 
                    onClick={() => setShowNotif(false)}
                  >
                    Xem chi tiết →
                  </Link>
                </div>
                <div className="dropdown-list" style={{ maxHeight: '280px', overflowY: 'auto' }}>
                  {notifications.length === 0 ? (
                    <div style={{ padding: '16px 12px', textAlign: 'center', fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
                      Không có thông báo mới.
                    </div>
                  ) : (
                    notifications.map(n => (
                      <Link 
                        key={n.id} 
                        to={n.link} 
                        className="dropdown-item" 
                        onClick={() => {
                          markNotificationRead(String(n.id));
                          setShowNotif(false);
                        }}
                        style={{ padding: '8px 12px', borderBottom: '1px solid var(--surface-subtle)' }}
                      >
                        <div className="d-flex items-start gap-2">
                          <span 
                            style={{
                              width: '8px',
                              height: '8px',
                              borderRadius: '50%',
                              backgroundColor: n.type === 'warning' ? '#C91C23' : n.isRead ? '#94A3B8' : '#1B2559',
                              marginTop: '5px',
                              flexShrink: 0
                            }}
                          ></span>
                          <div>
                            <div className="dropdown-title font-medium text-xs text-main">{n.title}</div>
                            <div className="dropdown-time text-xs text-muted mt-0.5">{n.time}</div>
                          </div>
                        </div>
                      </Link>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Global Command Bar Dialog (Ctrl + K) */}
      <CommandBar 
        isOpen={isCommandBarOpen} 
        onClose={() => setIsCommandBarOpen(false)} 
      />
    </>
  );
};
