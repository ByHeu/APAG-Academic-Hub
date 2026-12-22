// ==========================================================================
// APAG-SIS-Unified | Phát Thông báo Lớp Học Cố Vấn (Store-Connected)
// ==========================================================================

import React, { useState } from 'react';
import { Send } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useUnifiedStore } from '../../store/useUnifiedStore';
import { formatVietnamDateTime } from '../../utils/vietnamTime';
import { Utils } from '../../utils/utils';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Input,
  Select,
  Textarea,
} from '@/components/ui';

export const AdvisorNotifications: React.FC = () => {
  const { user } = useAuth();
  const announcements = useUnifiedStore((s) => s.announcements);
  const upsertAnnouncement = useUnifiedStore((s) => s.upsertAnnouncement);

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [targetClass, setTargetClass] = useState('2505HTTB');
  const [isUrgent, setIsUrgent] = useState(false);

  const handleSendBroadcast = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim() || !user) return;

    upsertAnnouncement(
      {
        title: `[Lớp ${targetClass}] ${title.trim()}`,
        content: content.trim(),
        authorName: user.fullName || 'TS. Nguyễn Năng Thành',
        authorUsername: user.username,
        authorRole: 'advisor',
        isPinned: false,
        targetAudience: 'STUDENTS',
        targetClasses: targetClass === 'ALL' ? [] : [targetClass],
        summary: content.trim().slice(0, 140),
        category: 'HOC_VU',
        priority: isUrgent ? 'HIGH' : 'NORMAL',
        isUrgent,
        isFacultyBadge: false,
        isPublished: true,
      },
      user
    );

    setTitle('');
    setContent('');
    setIsUrgent(false);
    Utils.showToast('Đã phát thông báo tới sinh viên lớp phụ trách và đồng bộ Bảng tin!', 'success');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      <Card className="lg:col-span-5">
        <CardHeader>
          <CardTitle>Soạn thảo thông báo lớp học</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSendBroadcast} className="flex flex-col gap-3.5">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-slate-700">Gửi tới lớp:</label>
              <Select value={targetClass} onChange={(e) => setTargetClass(e.target.value)}>
                <option value="2505HTTB">Lớp 2505HTTB</option>
                <option value="2505HTTA">Lớp 2505HTTA</option>
                <option value="ALL">Tất cả sinh viên phụ trách</option>
              </Select>
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-slate-700">Tiêu đề thông báo:</label>
              <Input
                placeholder="Nhập tiêu đề thông báo..."
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-slate-700">Nội dung chi tiết:</label>
              <Textarea
                rows={5}
                placeholder="Nhập nội dung nhắc nhở hoặc thông báo học vụ..."
                value={content}
                onChange={(e) => setContent(e.target.value)}
                required
              />
            </div>
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={isUrgent}
                onChange={(e) => setIsUrgent(e.target.checked)}
                className="rounded border-slate-300 text-brand-red focus:ring-brand-red"
              />
              <span>Đánh dấu thông báo khẩn</span>
            </label>
            <Button type="submit" className="w-full font-bold">
              <Send className="w-4 h-4" aria-hidden="true" />
              <span>Phát thông báo ngay</span>
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card className="lg:col-span-7">
        <CardHeader>
          <CardTitle>Lịch sử thông báo đã phát ({announcements.length})</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          {announcements.slice(0, 6).map((a) => (
            <div key={a.id} className="p-3.5 rounded-lg border border-slate-200 bg-surface-canvas flex flex-col gap-1">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  {a.isUrgent && <Badge variant="danger">Khẩn</Badge>}
                  <Badge variant="default">{a.authorRole}</Badge>
                </div>
                <span className="text-xs text-slate-500 tabular-nums">
                  {formatVietnamDateTime(a.createdAt)}
                </span>
              </div>
              <div className="text-sm font-bold text-slate-900">{a.title}</div>
              <div className="text-xs text-slate-600 line-clamp-2">{a.content}</div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
};
