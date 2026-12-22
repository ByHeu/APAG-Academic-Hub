// ==========================================================================
// APAG-SIS-Unified | Hộp thư Thông báo Học vụ Sinh viên (Store-Connected)
// ==========================================================================

import React, { useMemo, useState } from 'react';
import { Bell, CheckCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useUnifiedStore } from '../../store/useUnifiedStore';
import { formatVietnamDateTime } from '../../utils/vietnamTime';
import { Utils } from '../../utils/utils';
import { Badge, Button, Card, EmptyState } from '@/components/ui';

export const StudentNotifications: React.FC = () => {
  const { user } = useAuth();
  const notifications = useUnifiedStore((s) => s.notifications);
  const markNotificationRead = useUnifiedStore((s) => s.markNotificationRead);
  const markAllNotificationsRead = useUnifiedStore((s) => s.markAllNotificationsRead);
  const [filter, setFilter] = useState<'all' | 'unread'>('all');

  const myNotifications = useMemo(() => {
    const base = notifications.filter(
      (n) =>
        n.targetAudience === 'ALL' ||
        n.targetAudience === 'STUDENTS' ||
        n.recipientUsername === user?.username ||
        n.recipientUsername === user?.studentId
    );
    return filter === 'unread' ? base.filter((n) => !n.isRead) : base;
  }, [notifications, user, filter]);

  const handleMarkAll = () => {
    if (!user) return;
    markAllNotificationsRead(user);
    Utils.showToast('Đã đánh dấu đọc toàn bộ thông báo.', 'success');
  };

  return (
    <div className="flex flex-col gap-5">
      <Card className="p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Button
            variant={filter === 'all' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setFilter('all')}
          >
            Tất cả
          </Button>
          <Button
            variant={filter === 'unread' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setFilter('unread')}
          >
            Chưa đọc
          </Button>
        </div>
        <Button variant="secondary" size="sm" onClick={handleMarkAll}>
          <CheckCheck className="w-4 h-4" aria-hidden="true" />
          <span>Đánh dấu đã đọc tất cả</span>
        </Button>
      </Card>

      {myNotifications.length === 0 ? (
        <EmptyState
          icon={<Bell className="w-8 h-8" />}
          title="Không có thông báo nào"
          description="Các thông báo từ Văn phòng Khoa và Cố vấn học tập sẽ hiển thị tại đây."
        />
      ) : (
        <div className="flex flex-col gap-3">
          {myNotifications.map((n) => (
            <Card
              key={n.id}
              className={`p-4 flex flex-col gap-2 transition-colors ${
                !n.isRead ? 'border-brand-navy/40 bg-brand-navyLight/30' : 'bg-white'
              }`}
            >
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-2">
                  {!n.isRead && <Badge variant="crimson">Mới</Badge>}
                  <Badge variant={n.type.includes('REJECTION') ? 'danger' : 'default'}>
                    {n.type}
                  </Badge>
                </div>
                <span className="text-xs text-slate-500 tabular-nums">
                  {formatVietnamDateTime(n.createdAt)}
                </span>
              </div>
              <h3 className="text-sm font-bold text-slate-900">{n.title}</h3>
              {n.message && <p className="text-xs text-slate-600 leading-relaxed">{n.message}</p>}
              {!n.isRead && (
                <div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => markNotificationRead(n.id)}
                  >
                    Đánh dấu đã đọc
                  </Button>
                </div>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};
