// ==========================================================================
// APAG-SIS-Unified | Admin Collection Rounds & Drive Gateway Manager
// ==========================================================================

import React, { useState } from 'react';
import { Plus, FileSpreadsheet, CheckCircle2, AlertTriangle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useUnifiedStore } from '../../store/useUnifiedStore';
import { exportSheetsToXlsx } from '../../utils/excelHelper';
import { formatVietnamDateTime, fromVietnamDateTimeLocalInput, toVietnamDateTimeLocalInput } from '../../utils/vietnamTime';
import { ModalDialog } from '../../components/common/ModalDialog';
import { Utils } from '../../utils/utils';

export const CollectionsAdmin: React.FC = () => {
  const { user } = useAuth();
  const rounds = useUnifiedStore((s) => s.collectionRounds);
  const submissions = useUnifiedStore((s) => s.collectionSubmissions);
  const upsertCollectionRound = useUnifiedStore((s) => s.upsertCollectionRound);
  const reviewCollectionSubmission = useUnifiedStore((s) => s.reviewCollectionSubmission);

  const [showCreate, setShowCreate] = useState(false);
  const [title, setTitle] = useState('');
  const [code, setCode] = useState('');
  const [startsAt, setStartsAt] = useState(() => toVietnamDateTimeLocalInput(new Date()));
  const [endsAt, setEndsAt] = useState(() => toVietnamDateTimeLocalInput(new Date(Date.now() + 14 * 86_400_000)));
  const [maxSizeMb, setMaxSizeMb] = useState(10);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    const startIso = fromVietnamDateTimeLocalInput(startsAt);
    const endIso = fromVietnamDateTimeLocalInput(endsAt);
    if (!startIso || !endIso || Date.parse(endIso) <= Date.parse(startIso)) {
      Utils.showToast('Hạn kết thúc phải lớn hơn thời gian mở nhận (UTC+7).', 'error');
      return;
    }
    await upsertCollectionRound(
      {
        code: code.trim().toUpperCase() || `DOT-${Date.now()}`,
        title: title.trim(),
        description: 'Đợt thu hồ sơ tập trung do Khoa quản lý.',
        startsAt: startIso,
        endsAt: endIso,
        minFiles: 1,
        maxFiles: 3,
        maxFileSizeMb: Math.min(12, Math.max(1, maxSizeMb)),
        allowedExtensions: ['.pdf', '.docx'],
        fileNamingPattern: '{MSSV}_{HoTen}_{Lop}_{TenGoc}',
        allowResubmit: true,
        targetClasses: [],
        isActive: true,
      },
      user
    );
    Utils.showToast('Đã mở đợt thu hồ sơ mới!', 'success');
    setShowCreate(false);
    setTitle('');
    setCode('');
  };

  const handleExport = async () => {
    const rows = submissions.map((s, idx) => ({
      STT: idx + 1,
      DotThu: s.roundId,
      MSSV: s.studentCode,
      HoTen: s.studentName,
      Lop: s.classCode,
      TrangThai: s.status,
      ThoiGianNop: formatVietnamDateTime(s.submittedAt),
    }));
    await exportSheetsToXlsx([{ name: 'TongHop_DotThu', rows }], 'BaoCao_DotThu_APAG.xlsx');
    Utils.showToast('Đã xuất báo cáo tổng hợp đợt thu (.xlsx)!', 'success');
  };

  return (
    <div className="unified-page-stack">
      <div className="unified-toolbar">
        <h2 style={{ fontSize: '1.0625rem', fontWeight: 700, margin: 0 }}>Quản trị Đợt thu hồ sơ ({rounds.length})</h2>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button type="button" className="btn btn-secondary btn-sm" onClick={handleExport}>
            <FileSpreadsheet size={15} />
            <span>Xuất Excel</span>
          </button>
          <button type="button" className="btn btn-primary btn-sm" onClick={() => setShowCreate(true)}>
            <Plus size={15} />
            <span>Tạo đợt thu mới</span>
          </button>
        </div>
      </div>

      <div className="minimal-card" style={{ padding: 0, overflow: 'hidden' }}>
        <div className="unified-table-wrap">
          <table className="unified-table">
            <thead>
              <tr>
                <th>Mã đợt</th>
                <th>Tiêu đề</th>
                <th>Hạn chót (UTC+7)</th>
                <th>Bài nộp</th>
              </tr>
            </thead>
            <tbody>
              {rounds.map((r) => (
                <tr key={r.id}>
                  <td style={{ fontFamily: 'var(--font-mono)', fontWeight: 700 }}>{r.code}</td>
                  <td>{r.title}</td>
                  <td>{formatVietnamDateTime(r.endsAt)}</td>
                  <td>{submissions.filter((s) => s.roundId === r.id).length} bài</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {submissions.length > 0 && (
        <div className="minimal-card" style={{ padding: 0, overflow: 'hidden' }}>
          <div className="unified-table-wrap">
            <table className="unified-table">
              <thead>
                <tr>
                  <th>Sinh viên</th>
                  <th>Tệp đã nộp</th>
                  <th>Trạng thái</th>
                  <th style={{ textAlign: 'right' }}>Rà soát</th>
                </tr>
              </thead>
              <tbody>
                {submissions.map((sub) => (
                  <tr key={sub.id}>
                    <td>
                      <strong>{sub.studentName}</strong> ({sub.studentCode})
                    </td>
                    <td>{sub.files.map((f) => f.name).join(', ')}</td>
                    <td><span className="badge badge-primary">{sub.status}</span></td>
                    <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        style={{ marginRight: '6px' }}
                        onClick={() => user && reviewCollectionSubmission({ submissionId: sub.id, status: 'APPROVED', reviewerNote: 'Hợp lệ', actor: user })}
                      >
                        <CheckCircle2 size={14} />
                        <span>Hợp lệ</span>
                      </button>
                      <button
                        type="button"
                        className="btn btn-warning btn-sm"
                        onClick={() => user && reviewCollectionSubmission({ submissionId: sub.id, status: 'NEEDS_REVISION', reviewerNote: 'Vui lòng bổ sung bản scan rõ nét', actor: user })}
                      >
                        <AlertTriangle size={14} />
                        <span>Nộp lại</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <ModalDialog isOpen={showCreate} onClose={() => setShowCreate(false)} titleId="new-round-title">
        <form onSubmit={handleCreate} style={{ padding: '22px 24px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <h3 id="new-round-title" style={{ margin: 0, fontSize: '1.0625rem', fontWeight: 700 }}>Tạo đợt thu hồ sơ mới</h3>
          <input type="text" className="form-control" placeholder="Mã đợt (VD: DOT-KLTN-2026)" value={code} onChange={(e) => setCode(e.target.value)} required />
          <input type="text" className="form-control" placeholder="Tiêu đề đợt thu" value={title} onChange={(e) => setTitle(e.target.value)} required />
          <div className="unified-grid-2">
            <div>
              <label className="form-label">Bắt đầu (UTC+7)</label>
              <input type="datetime-local" className="form-control" value={startsAt} onChange={(e) => setStartsAt(e.target.value)} required />
            </div>
            <div>
              <label className="form-label">Hạn chót (UTC+7)</label>
              <input type="datetime-local" className="form-control" value={endsAt} onChange={(e) => setEndsAt(e.target.value)} required />
            </div>
          </div>
          <div>
            <label className="form-label">Dung lượng tối đa/tệp (1–12 MB an toàn cho Gateway)</label>
            <input type="number" min={1} max={12} className="form-control" value={maxSizeMb} onChange={(e) => setMaxSizeMb(Number(e.target.value))} />
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
            <button type="button" className="btn btn-secondary" onClick={() => setShowCreate(false)}>Hủy</button>
            <button type="submit" className="btn btn-primary">Mở đợt thu</button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
};
