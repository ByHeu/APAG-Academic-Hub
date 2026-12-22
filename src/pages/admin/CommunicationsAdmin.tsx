// ==========================================================================
// APAG-SIS-Unified | Admin Announcements & Directory Manager
// ==========================================================================

import React, { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useUnifiedStore } from '../../store/useUnifiedStore';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { ModalDialog } from '../../components/common/ModalDialog';
import { Utils } from '../../utils/utils';

export const CommunicationsAdmin: React.FC = () => {
  const { user } = useAuth();
  const announcements = useUnifiedStore((s) => s.announcements);
  const contacts = useUnifiedStore((s) => s.directoryContacts);
  const upsertAnnouncement = useUnifiedStore((s) => s.upsertAnnouncement);
  const deleteAnnouncement = useUnifiedStore((s) => s.deleteAnnouncement);
  const upsertDirectoryContact = useUnifiedStore((s) => s.upsertDirectoryContact);
  const deleteDirectoryContact = useUnifiedStore((s) => s.deleteDirectoryContact);

  const [tab, setTab] = useState<'announcements' | 'directory'>('announcements');
  const [showNewAnn, setShowNewAnn] = useState(false);
  const [annTitle, setAnnTitle] = useState('');
  const [annContent, setAnnContent] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<{ type: 'ann' | 'cnt'; id: string; label: string } | null>(null);

  const [showNewCnt, setShowNewCnt] = useState(false);
  const [cntName, setCntName] = useState('');
  const [cntEmail, setCntEmail] = useState('');
  const [cntPhone, setCntPhone] = useState('');

  return (
    <div className="unified-page-stack">
      <div className="unified-toolbar">
        <div className="segmented-control">
          <button type="button" className={`segmented-btn ${tab === 'announcements' ? 'active' : ''}`} onClick={() => setTab('announcements')}>
            Thông báo Khoa ({announcements.length})
          </button>
          <button type="button" className={`segmented-btn ${tab === 'directory' ? 'active' : ''}`} onClick={() => setTab('directory')}>
            Danh bạ Khoa ({contacts.length})
          </button>
        </div>
        <button
          type="button"
          className="btn btn-primary btn-sm"
          onClick={() => (tab === 'announcements' ? setShowNewAnn(true) : setShowNewCnt(true))}
        >
          <Plus size={15} />
          <span>{tab === 'announcements' ? 'Đăng thông báo' : 'Thêm liên hệ'}</span>
        </button>
      </div>

      {tab === 'announcements' ? (
        <div className="unified-page-stack">
          {announcements.map((a) => (
            <div key={a.id} className="minimal-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px' }}>
              <div>
                <h3 style={{ margin: '0 0 4px', fontSize: '1rem', fontWeight: 700 }}>{a.title}</h3>
                <p style={{ margin: 0, fontSize: '0.875rem', color: 'var(--text-secondary)' }}>{a.content}</p>
              </div>
              <button type="button" className="btn btn-danger btn-sm" onClick={() => setDeleteTarget({ type: 'ann', id: a.id, label: a.title })}>
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div className="minimal-card" style={{ padding: 0, overflow: 'hidden' }}>
          <div className="unified-table-wrap">
            <table className="unified-table">
              <thead>
                <tr>
                  <th>Họ tên</th>
                  <th>Email</th>
                  <th>SĐT</th>
                  <th style={{ textAlign: 'right' }}>Xóa</th>
                </tr>
              </thead>
              <tbody>
                {contacts.map((c) => (
                  <tr key={c.id}>
                    <td><strong>{c.fullName}</strong></td>
                    <td>{c.email}</td>
                    <td>{c.phone}</td>
                    <td style={{ textAlign: 'right' }}>
                      <button type="button" className="btn btn-danger btn-sm" onClick={() => setDeleteTarget({ type: 'cnt', id: c.id, label: c.fullName })}>
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <ModalDialog isOpen={showNewAnn} onClose={() => setShowNewAnn(false)} titleId="new-ann-title">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!user) return;
            upsertAnnouncement(
              {
                title: annTitle,
                summary: annContent.slice(0, 120),
                content: annContent,
                category: 'HOC_VU',
                priority: 'HIGH',
                isUrgent: false,
                isPinned: true,
                isPublished: true,
                isFacultyBadge: true,
                authorUsername: user.username,
                authorName: user.fullName || user.name,
                authorRole: user.role,
                targetAudience: 'ALL',
                targetClasses: [],
              },
              user
            );
            Utils.showToast('Đã đăng thông báo mới!', 'success');
            setShowNewAnn(false);
            setAnnTitle('');
            setAnnContent('');
          }}
          style={{ padding: '22px 24px', display: 'flex', flexDirection: 'column', gap: '12px' }}
        >
          <h3 id="new-ann-title" style={{ margin: 0, fontSize: '1.0625rem', fontWeight: 700 }}>Đăng thông báo Khoa</h3>
          <input type="text" className="form-control" placeholder="Tiêu đề thông báo" value={annTitle} onChange={(e) => setAnnTitle(e.target.value)} required />
          <textarea rows={4} className="form-control" placeholder="Nội dung thông báo..." value={annContent} onChange={(e) => setAnnContent(e.target.value)} required />
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
            <button type="button" className="btn btn-secondary" onClick={() => setShowNewAnn(false)}>Hủy</button>
            <button type="submit" className="btn btn-primary">Đăng thông báo</button>
          </div>
        </form>
      </ModalDialog>

      <ModalDialog isOpen={showNewCnt} onClose={() => setShowNewCnt(false)} titleId="new-cnt-title">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!user) return;
            upsertDirectoryContact(
              {
                fullName: cntName,
                title: 'Cán bộ / Giảng viên Khoa',
                department: 'Khoa Công nghệ & Quản trị số',
                email: cntEmail,
                phone: cntPhone,
                officeLocation: 'Nhà A1 - APAG',
                displayOrder: contacts.length + 1,
              },
              user
            );
            Utils.showToast('Đã thêm liên hệ vào danh bạ!', 'success');
            setShowNewCnt(false);
            setCntName('');
            setCntEmail('');
            setCntPhone('');
          }}
          style={{ padding: '22px 24px', display: 'flex', flexDirection: 'column', gap: '12px' }}
        >
          <h3 id="new-cnt-title" style={{ margin: 0, fontSize: '1.0625rem', fontWeight: 700 }}>Thêm liên hệ Danh bạ</h3>
          <input type="text" className="form-control" placeholder="Họ và tên" value={cntName} onChange={(e) => setCntName(e.target.value)} required />
          <input type="email" className="form-control" placeholder="Email công vụ" value={cntEmail} onChange={(e) => setCntEmail(e.target.value)} required />
          <input type="text" className="form-control" placeholder="Số điện thoại" value={cntPhone} onChange={(e) => setCntPhone(e.target.value)} required />
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
            <button type="button" className="btn btn-secondary" onClick={() => setShowNewCnt(false)}>Hủy</button>
            <button type="submit" className="btn btn-primary">Lưu liên hệ</button>
          </div>
        </form>
      </ModalDialog>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title="Xác nhận xóa?"
        description={`Bạn có chắc muốn xóa "${deleteTarget?.label || ''}"?`}
        confirmLabel="Xác nhận xóa"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget && user) {
            if (deleteTarget.type === 'ann') deleteAnnouncement(deleteTarget.id, user);
            else deleteDirectoryContact(deleteTarget.id, user);
            Utils.showToast('Đã xóa thành công.', 'success');
          }
          setDeleteTarget(null);
        }}
      />
    </div>
  );
};
