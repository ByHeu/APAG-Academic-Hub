// ==========================================================================
// APAG-SIS-Unified | Student Forms Library & 1-Tier / 2-Tier Submission
// ==========================================================================

import React, { useMemo, useState } from 'react';
import { Download, Send, Search, FileText, Upload, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { FORM_GROUPS } from '../../data/formsCatalog';
import { validateFilesWithMagicBytes } from '../../security/fileValidator';
import { useUnifiedStore } from '../../store/useUnifiedStore';
import type { FormCatalogItem, SubmissionAttachment } from '../../types';
import { ModalDialog } from '../../components/common/ModalDialog';
import { Utils } from '../../utils/utils';
import { formatVietnamDateTime } from '../../utils/vietnamTime';

const STEP_BADGE: Record<string, { label: string; cls: string }> = {
  CHO_CVHT: { label: 'Chờ CVHT duyệt', cls: 'badge-warning' },
  CHO_KHOA: { label: 'Chờ Khoa duyệt', cls: 'badge-primary' },
  HOAN_TAT: { label: 'Đã hoàn tất', cls: 'badge-success' },
  TU_CHOI: { label: 'Từ chối', cls: 'badge-danger' },
};

export const StudentForms: React.FC = () => {
  const { user } = useAuth();
  const formsCatalog = useUnifiedStore((s) => s.formsCatalog);
  const submissions = useUnifiedStore((s) => s.submissions);
  const submitFormRequest = useUnifiedStore((s) => s.submitFormRequest);

  const [tab, setTab] = useState<'catalog' | 'history'>('catalog');
  const [group, setGroup] = useState('ALL');
  const [search, setSearch] = useState('');
  const [activeForm, setActiveForm] = useState<FormCatalogItem | null>(null);
  const [reason, setReason] = useState('');
  const [files, setFiles] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);

  const myCode = (user?.studentId || user?.username || '').toUpperCase();

  const filteredForms = useMemo(() => {
    const q = search.trim().toLowerCase();
    return formsCatalog.filter(
      (f) =>
        f.isActive &&
        (group === 'ALL' || f.group === group) &&
        (!q || f.code.toLowerCase().includes(q) || f.title.toLowerCase().includes(q))
    );
  }, [formsCatalog, group, search]);

  const mySubmissions = useMemo(
    () => submissions.filter((s) => s.studentCode === myCode),
    [submissions, myCode]
  );

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const incoming = Array.from(e.target.files || []);
    if (incoming.length === 0) return;
    const { validFiles, rejectedMessages } = await validateFilesWithMagicBytes(incoming);
    if (rejectedMessages.length > 0) {
      Utils.showToast(rejectedMessages[0], 'error');
    }
    setFiles((prev) => [...prev, ...validFiles].slice(0, 5));
    e.target.value = '';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeForm || !user) return;
    if (!reason.trim()) {
      Utils.showToast('Vui lòng nhập lý do/nội dung đề nghị.', 'warning');
      return;
    }

    setBusy(true);
    try {
      const attachments: SubmissionAttachment[] = files.map((f, idx) => ({
        id: `ATT-${Date.now()}-${idx}`,
        name: f.name,
        size: f.size,
        mimeType: f.type || 'application/octet-stream',
        url: '',
      }));

      await submitFormRequest({
        form: activeForm,
        student: user,
        reason,
        attachments,
      });
      Utils.showToast(`Đã nộp hồ sơ ${activeForm.code} thành công!`, 'success');
      setActiveForm(null);
      setReason('');
      setFiles([]);
      setTab('history');
    } catch (err) {
      Utils.showToast((err as Error)?.message || 'Không thể nộp hồ sơ.', 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="unified-page-stack">
      <div className="unified-toolbar">
        <div className="segmented-control">
          <button type="button" className={`segmented-btn ${tab === 'catalog' ? 'active' : ''}`} onClick={() => setTab('catalog')}>
            Thư viện 48 Biểu mẫu
          </button>
          <button type="button" className={`segmented-btn ${tab === 'history' ? 'active' : ''}`} onClick={() => setTab('history')}>
            Đơn đã nộp ({mySubmissions.length})
          </button>
        </div>
      </div>

      {tab === 'catalog' ? (
        <>
          <div className="filter-card unified-toolbar">
            <div style={{ position: 'relative', flex: '1 1 260px' }}>
              <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input
                type="text"
                className="form-control"
                style={{ paddingLeft: '36px' }}
                placeholder="Tìm mã hoặc tên biểu mẫu..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <select className="form-control" style={{ maxWidth: '280px' }} value={group} onChange={(e) => setGroup(e.target.value)}>
              {FORM_GROUPS.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.label}
                </option>
              ))}
            </select>
          </div>

          <div className="minimal-card" style={{ padding: 0, overflow: 'hidden' }}>
            <div className="unified-table-wrap">
              <table className="unified-table">
                <thead>
                  <tr>
                    <th>Mã mẫu</th>
                    <th>Tên biểu mẫu</th>
                    <th>Quy trình</th>
                    <th style={{ textAlign: 'right' }}>Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredForms.map((f) => (
                    <tr key={f.code}>
                      <td style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: 'var(--primary)' }}>{f.code}</td>
                      <td>{f.title}</td>
                      <td>
                        <span className={`badge ${f.requiresAdvisorReview ? 'badge-primary' : 'badge-success'}`}>
                          {f.requiresAdvisorReview ? '2 cấp (CVHT → Khoa)' : '1 cấp (Trực tiếp Khoa)'}
                        </span>
                      </td>
                      <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                        <a
                          href={`/template/${encodeURIComponent(f.fileName)}`}
                          download={f.fileName}
                          className="btn btn-secondary btn-sm"
                          style={{ marginRight: '8px' }}
                        >
                          <Download size={14} />
                          <span>Tải .docx</span>
                        </a>
                        <button type="button" className="btn btn-primary btn-sm" onClick={() => setActiveForm(f)}>
                          <Send size={14} />
                          <span>Nộp đơn</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      ) : (
        <div className="unified-page-stack">
          {mySubmissions.length === 0 ? (
            <div className="minimal-card" style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>
              Bạn chưa nộp đơn biểu mẫu nào.
            </div>
          ) : (
            mySubmissions.map((sub) => {
              const badge = STEP_BADGE[sub.currentStep] || STEP_BADGE.CHO_CVHT;
              return (
                <div key={sub.id} className="minimal-card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <FileText size={16} color="var(--primary)" />
                      <strong>{sub.formCode}</strong>
                      <span>— {sub.formTitle}</span>
                    </div>
                    <span className={`badge ${badge.cls}`}>{badge.label}</span>
                  </div>
                  <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', margin: '8px 0' }}>{sub.reason}</p>
                  {sub.advisorNote && (
                    <div className="nested-card" style={{ padding: '10px 12px', fontSize: '0.8125rem', marginBottom: '6px' }}>
                      <strong>Phản hồi CVHT:</strong> {sub.advisorNote}
                    </div>
                  )}
                  {sub.facultyNote && (
                    <div className="nested-card" style={{ padding: '10px 12px', fontSize: '0.8125rem' }}>
                      <strong>Phản hồi Khoa:</strong> {sub.facultyNote}
                    </div>
                  )}
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '8px' }}>
                    Nộp lúc: {formatVietnamDateTime(sub.createdAt)}
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      <ModalDialog isOpen={Boolean(activeForm)} onClose={() => !busy && setActiveForm(null)} disableClose={busy} titleId="submit-form-title">
        {activeForm && (
          <form onSubmit={handleSubmit} style={{ padding: '22px 24px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 id="submit-form-title" style={{ margin: 0, fontSize: '1.0625rem', fontWeight: 700 }}>
                Nộp đơn {activeForm.code}
              </h3>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setActiveForm(null)} disabled={busy}>
                <X size={16} />
              </button>
            </div>
            <p style={{ margin: 0, fontSize: '0.875rem', color: 'var(--text-secondary)' }}>{activeForm.title}</p>

            <div>
              <label className="form-label" htmlFor="form-reason">Lý do &amp; nội dung đề nghị *</label>
              <textarea
                id="form-reason"
                rows={4}
                className="form-control"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Trình bày rõ lý do, học phần liên quan hoặc yêu cầu cụ thể..."
                required
              />
            </div>

            <div>
              <label className="form-label" htmlFor="form-files">Tệp đính kèm (.pdf, .docx, ảnh)</label>
              <label className="btn btn-secondary btn-sm" style={{ cursor: 'pointer' }}>
                <Upload size={14} />
                <span>Chọn tệp đính kèm ({files.length}/5)</span>
                <input id="form-files" type="file" multiple className="hidden" style={{ display: 'none' }} onChange={handleFileChange} />
              </label>
              {files.length > 0 && (
                <div style={{ marginTop: '8px', display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                  {files.map((f, idx) => (
                    <span key={`${f.name}-${idx}`} className="badge badge-outline">
                      {f.name}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '6px' }}>
              <button type="button" className="btn btn-secondary" onClick={() => setActiveForm(null)} disabled={busy}>
                Hủy bỏ
              </button>
              <button type="submit" className="btn btn-primary" disabled={busy}>
                <Send size={15} />
                <span>{busy ? 'Đang gửi...' : 'Xác nhận nộp đơn'}</span>
              </button>
            </div>
          </form>
        )}
      </ModalDialog>
    </div>
  );
};
