// ==========================================================================
// APAG-SIS-Unified | Student Collection Rounds Page
// ==========================================================================

import React, { useMemo, useState } from 'react';
import { FolderUp, Download, Upload, Clock, CheckCircle2, AlertTriangle, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { validateFilesWithMagicBytes } from '../../security/fileValidator';
import { useUnifiedStore } from '../../store/useUnifiedStore';
import type { CollectionRound } from '../../types';
import { buildStandardizedFileName } from '../../utils/academicRules';
import { formatVietnamDateTime, getCollectionRoundStatus } from '../../utils/vietnamTime';
import { ModalDialog } from '../../components/common/ModalDialog';
import { Utils } from '../../utils/utils';

export const StudentCollections: React.FC = () => {
  const { user } = useAuth();
  const rounds = useUnifiedStore((s) => s.collectionRounds);
  const submissions = useUnifiedStore((s) => s.collectionSubmissions);
  const submitCollectionFiles = useUnifiedStore((s) => s.submitCollectionFiles);

  const [selectedRound, setSelectedRound] = useState<CollectionRound | null>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [studentEmail, setStudentEmail] = useState(user?.email || '');
  const [studentNote, setStudentNote] = useState('');
  const [busy, setBusy] = useState(false);

  const myCode = (user?.studentId || user?.username || '').toUpperCase();
  const myClass = (user?.class || '25HTTB01').toUpperCase();

  const visibleRounds = useMemo(
    () =>
      rounds.filter(
        (r) => r.targetClasses.length === 0 || r.targetClasses.includes(myClass)
      ),
    [rounds, myClass]
  );

  const handleFilePick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!selectedRound) return;
    const incoming = Array.from(e.target.files || []);
    const { validFiles, rejectedMessages } = await validateFilesWithMagicBytes(
      incoming,
      selectedRound.allowedExtensions
    );
    if (rejectedMessages.length > 0) {
      Utils.showToast(rejectedMessages[0], 'error');
    }
    setFiles((prev) => [...prev, ...validFiles].slice(0, selectedRound.maxFiles));
    e.target.value = '';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRound || !user) return;
    if (files.length < selectedRound.minFiles) {
      Utils.showToast(`Cần chọn tối thiểu ${selectedRound.minFiles} tệp.`, 'warning');
      return;
    }

    setBusy(true);
    try {
      await submitCollectionFiles({
        round: selectedRound,
        student: user,
        classCode: myClass,
        studentEmail,
        studentNote,
        files,
      });
      Utils.showToast('Đã nộp hồ sơ đợt thu thành công!', 'success');
      setSelectedRound(null);
      setFiles([]);
      setStudentNote('');
    } catch (err) {
      Utils.showToast((err as Error)?.message || 'Không thể nộp hồ sơ.', 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="unified-page-stack">
      {visibleRounds.map((r) => {
        const status = getCollectionRoundStatus(r);
        const mySub = submissions.find((s) => s.roundId === r.id && s.studentCode === myCode);

        return (
          <div key={r.id} className="minimal-card" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '10px' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                  <span className={`badge ${status.badgeClass}`}>{status.label}</span>
                  <span className="badge badge-outline" style={{ fontFamily: 'var(--font-mono)' }}>{r.code}</span>
                </div>
                <h3 style={{ fontSize: '1.0625rem', fontWeight: 700, margin: '8px 0 4px' }}>{r.title}</h3>
                <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', margin: 0 }}>{r.description}</p>
              </div>
              <div style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', textAlign: 'right' }}>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                  <Clock size={14} />
                  <span>Hạn nộp: {formatVietnamDateTime(r.endsAt)}</span>
                </div>
                <div style={{ fontWeight: 600, color: 'var(--primary)', marginTop: '4px' }}>{status.remainingText}</div>
              </div>
            </div>

            {mySub && (
              <div className="nested-card" style={{ padding: '12px 14px', fontSize: '0.875rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontWeight: 600 }}>
                    {mySub.status === 'APPROVED' ? <CheckCircle2 size={16} color="var(--success)" /> : <AlertTriangle size={16} color="var(--warning)" />}
                    Đã nộp lần #{mySub.version} ({mySub.files.length} tệp) — {mySub.status === 'APPROVED' ? 'Hợp lệ' : mySub.status === 'NEEDS_REVISION' ? 'Yêu cầu nộp lại' : 'Chờ rà soát'}
                  </span>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{formatVietnamDateTime(mySub.submittedAt)}</span>
                </div>
                {mySub.reviewerNote && <p style={{ margin: '6px 0 0', color: 'var(--danger-text)' }}>Ghi chú rà soát: {mySub.reviewerNote}</p>}
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                <span className="badge badge-outline">Số tệp: {r.minFiles}–{r.maxFiles}</span>
                <span className="badge badge-outline">Tối đa: {r.maxFileSizeMb} MB</span>
                <span className="badge badge-outline">Định dạng: {r.allowedExtensions.join(', ')}</span>
              </div>
              <div style={{ display: 'flex', gap: '8px' }}>
                {r.templateFileUrl && (
                  <a href={r.templateFileUrl} download={r.templateFileName} className="btn btn-secondary btn-sm">
                    <Download size={14} />
                    <span>Tải mẫu</span>
                  </a>
                )}
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  disabled={!status.canSubmit || (Boolean(mySub) && !r.allowResubmit)}
                  onClick={() => {
                    setSelectedRound(r);
                    setFiles([]);
                  }}
                >
                  <FolderUp size={14} />
                  <span>{mySub ? 'Cập nhật / Nộp lại' : 'Nộp hồ sơ'}</span>
                </button>
              </div>
            </div>
          </div>
        );
      })}

      <ModalDialog isOpen={Boolean(selectedRound)} onClose={() => !busy && setSelectedRound(null)} disableClose={busy} titleId="col-submit-title">
        {selectedRound && (
          <form onSubmit={handleSubmit} style={{ padding: '22px 24px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 id="col-submit-title" style={{ margin: 0, fontSize: '1.0625rem', fontWeight: 700 }}>
                {selectedRound.title}
              </h3>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setSelectedRound(null)} disabled={busy}>
                <X size={16} />
              </button>
            </div>

            <div>
              <label className="form-label" htmlFor="col-email">Email nhận xác nhận *</label>
              <input id="col-email" type="email" className="form-control" value={studentEmail} onChange={(e) => setStudentEmail(e.target.value)} required />
            </div>

            <div>
              <label className="form-label" htmlFor="col-files">Chọn tệp hồ sơ ({files.length}/{selectedRound.maxFiles})</label>
              <label className="btn btn-secondary btn-sm" style={{ cursor: 'pointer' }}>
                <Upload size={14} />
                <span>Chọn tệp ({selectedRound.allowedExtensions.join(', ')})</span>
                <input id="col-files" type="file" multiple accept={selectedRound.allowedExtensions.join(',')} style={{ display: 'none' }} onChange={handleFilePick} />
              </label>
              {files.length > 0 && (
                <div className="nested-card" style={{ padding: '10px 12px', marginTop: '8px', fontSize: '0.8125rem' }}>
                  <strong>Tên tệp sẽ lưu chuẩn hóa:</strong>
                  {files.map((f, idx) => (
                    <div key={`${f.name}-${idx}`} style={{ fontFamily: 'var(--font-mono)', marginTop: '4px', color: 'var(--primary)' }}>
                      {buildStandardizedFileName(selectedRound.fileNamingPattern, {
                        studentCode: myCode,
                        studentName: user?.fullName || user?.name || 'SinhVien',
                        classCode: myClass,
                        originalName: f.name,
                        index: files.length > 1 ? idx : undefined,
                      })}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div>
              <label className="form-label" htmlFor="col-note">Ghi chú bổ sung</label>
              <textarea id="col-note" rows={2} className="form-control" value={studentNote} onChange={(e) => setStudentNote(e.target.value)} />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button type="button" className="btn btn-secondary" onClick={() => setSelectedRound(null)} disabled={busy}>Hủy</button>
              <button type="submit" className="btn btn-primary" disabled={busy}>
                <FolderUp size={15} />
                <span>{busy ? 'Đang nộp...' : 'Xác nhận nộp'}</span>
              </button>
            </div>
          </form>
        )}
      </ModalDialog>
    </div>
  );
};
