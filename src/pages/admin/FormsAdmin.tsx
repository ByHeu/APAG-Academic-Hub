// ==========================================================================
// APAG-SIS-Unified | Admin Step-2 Form Approval & 48+ Forms Catalog Manager
// ==========================================================================

import React, { useState } from 'react';
import { CheckCircle2, XCircle, FileText, Trash2, Plus } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useUnifiedStore } from '../../store/useUnifiedStore';
import type { FormCatalogItem, FormSubmission } from '../../types';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { ModalDialog } from '../../components/common/ModalDialog';
import { Utils } from '../../utils/utils';

export const FormsAdmin: React.FC = () => {
  const { user } = useAuth();
  const submissions = useUnifiedStore((s) => s.submissions);
  const formsCatalog = useUnifiedStore((s) => s.formsCatalog);
  const facultyReviewSubmission = useUnifiedStore((s) => s.facultyReviewSubmission);
  const upsertFormCatalogItem = useUnifiedStore((s) => s.upsertFormCatalogItem);
  const deleteFormCatalogItem = useUnifiedStore((s) => s.deleteFormCatalogItem);

  const [tab, setTab] = useState<'submissions' | 'catalog'>('submissions');
  const [reviewing, setReviewing] = useState<FormSubmission | null>(null);
  const [facultyNote, setFacultyNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [confirmDeleteCode, setConfirmDeleteCode] = useState<string | null>(null);
  const [editingForm, setEditingForm] = useState<FormCatalogItem | null>(null);

  const handleOpenReview = (sub: FormSubmission) => {
    setReviewing(sub);
    setFacultyNote(sub.facultyNote || '');
  };

  const handleDecision = async (decision: 'DA_DUYET' | 'TU_CHOI') => {
    if (!reviewing || !user) return;
    setBusy(true);
    try {
      await facultyReviewSubmission({ submissionId: reviewing.id, decision, note: facultyNote, actor: user });
      Utils.showToast(
        decision === 'DA_DUYET' ? 'Đã phê duyệt & hoàn tất hồ sơ!' : 'Đã từ chối hồ sơ.',
        'success'
      );
      setReviewing(null);
      setFacultyNote('');
    } catch (err) {
      Utils.showToast((err as Error)?.message || 'Không thể xử lý hồ sơ.', 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="unified-page-stack">
      <div className="unified-toolbar">
        <div className="segmented-control">
          <button type="button" className={`segmented-btn ${tab === 'submissions' ? 'active' : ''}`} onClick={() => setTab('submissions')}>
            Phê duyệt đơn Bước 2 ({submissions.filter((s) => s.currentStep === 'CHO_KHOA').length} chờ)
          </button>
          <button type="button" className={`segmented-btn ${tab === 'catalog' ? 'active' : ''}`} onClick={() => setTab('catalog')}>
            Danh mục Biểu mẫu ({formsCatalog.length})
          </button>
        </div>
        {tab === 'catalog' && (
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() =>
              setEditingForm({
                code: `BM-NEW-${formsCatalog.length + 1}`,
                group: 'A',
                title: '',
                fileName: '',
                requiresAdvisorReview: true,
                isActive: true,
              })
            }
          >
            <Plus size={15} />
            <span>Thêm biểu mẫu</span>
          </button>
        )}
      </div>

      {tab === 'submissions' ? (
        <div className="minimal-card" style={{ padding: 0, overflow: 'hidden' }}>
          <div className="unified-table-wrap">
            <table className="unified-table">
              <thead>
                <tr>
                  <th>Sinh viên</th>
                  <th>Biểu mẫu</th>
                  <th>Trạng thái</th>
                  <th style={{ textAlign: 'right' }}>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {submissions.map((sub) => (
                  <tr key={sub.id}>
                    <td>
                      <strong>{sub.studentName}</strong>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{sub.studentCode} • {sub.classCode}</div>
                    </td>
                    <td>
                      <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700 }}>{sub.formCode}</span>
                      <div style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>{sub.formTitle}</div>
                    </td>
                    <td>
                      <span className={`badge ${sub.currentStep === 'CHO_KHOA' ? 'badge-primary' : sub.currentStep === 'HOAN_TAT' ? 'badge-success' : 'badge-warning'}`}>
                        {sub.currentStep}
                      </span>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <button type="button" className="btn btn-primary btn-sm" onClick={() => handleOpenReview(sub)}>
                        <FileText size={14} />
                        <span>{sub.currentStep === 'CHO_KHOA' ? 'Phê duyệt Khoa' : 'Xem chi tiết'}</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="minimal-card" style={{ padding: 0, overflow: 'hidden' }}>
          <div className="unified-table-wrap">
            <table className="unified-table">
              <thead>
                <tr>
                  <th>Mã mẫu</th>
                  <th>Tên biểu mẫu</th>
                  <th>Quy trình</th>
                  <th style={{ textAlign: 'right' }}>Xóa</th>
                </tr>
              </thead>
              <tbody>
                {formsCatalog.map((f) => (
                  <tr key={f.code}>
                    <td style={{ fontFamily: 'var(--font-mono)', fontWeight: 700 }}>{f.code}</td>
                    <td>{f.title}</td>
                    <td>{f.requiresAdvisorReview ? '2 cấp (CVHT → Khoa)' : '1 cấp (Trực tiếp Khoa)'}</td>
                    <td style={{ textAlign: 'right' }}>
                      <button type="button" className="btn btn-danger btn-sm" onClick={() => setConfirmDeleteCode(f.code)}>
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

      <ModalDialog isOpen={Boolean(reviewing)} onClose={() => !busy && setReviewing(null)} disableClose={busy} titleId="fac-review-title">
        {reviewing && (
          <div style={{ padding: '22px 24px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <h3 id="fac-review-title" style={{ margin: 0, fontSize: '1.0625rem', fontWeight: 700 }}>
              {reviewing.formCode} — {reviewing.studentName} ({reviewing.studentCode})
            </h3>
            <div className="nested-card" style={{ padding: '12px', fontSize: '0.875rem' }}>{reviewing.reason}</div>
            {reviewing.currentStep === 'CHO_KHOA' ? (
              <>
                <div>
                  <label className="form-label" htmlFor="fac-note">Ý kiến phê duyệt của Văn phòng Khoa</label>
                  <textarea id="fac-note" rows={3} className="form-control" value={facultyNote} onChange={(e) => setFacultyNote(e.target.value)} />
                </div>
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                  <button type="button" className="btn btn-danger" disabled={busy} onClick={() => handleDecision('TU_CHOI')}>
                    <XCircle size={15} />
                    <span>Từ chối</span>
                  </button>
                  <button type="button" className="btn btn-primary" disabled={busy} onClick={() => handleDecision('DA_DUYET')}>
                    <CheckCircle2 size={15} />
                    <span>Phê duyệt &amp; Hoàn tất</span>
                  </button>
                </div>
              </>
            ) : (
              <div className="nested-card" style={{ padding: '12px', fontSize: '0.875rem' }}>
                Hồ sơ đang ở trạng thái <strong>{reviewing.currentStep}</strong> (chế độ chỉ xem).
              </div>
            )}
          </div>
        )}
      </ModalDialog>

      <ModalDialog isOpen={Boolean(editingForm)} onClose={() => setEditingForm(null)} titleId="edit-form-title">
        {editingForm && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!user) return;
              upsertFormCatalogItem(editingForm, user);
              Utils.showToast('Đã lưu biểu mẫu!', 'success');
              setEditingForm(null);
            }}
            style={{ padding: '22px 24px', display: 'flex', flexDirection: 'column', gap: '12px' }}
          >
            <h3 id="edit-form-title" style={{ margin: 0, fontSize: '1.0625rem', fontWeight: 700 }}>Thêm / Sửa biểu mẫu</h3>
            <input type="text" className="form-control" placeholder="Mã mẫu" value={editingForm.code} onChange={(e) => setEditingForm({ ...editingForm, code: e.target.value })} required />
            <input type="text" className="form-control" placeholder="Tên biểu mẫu" value={editingForm.title} onChange={(e) => setEditingForm({ ...editingForm, title: e.target.value })} required />
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.875rem' }}>
              <input type="checkbox" checked={editingForm.requiresAdvisorReview} onChange={(e) => setEditingForm({ ...editingForm, requiresAdvisorReview: e.target.checked })} />
              <span>Yêu cầu Cố vấn học tập duyệt Bước 1</span>
            </label>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button type="button" className="btn btn-secondary" onClick={() => setEditingForm(null)}>Hủy</button>
              <button type="submit" className="btn btn-primary">Lưu biểu mẫu</button>
            </div>
          </form>
        )}
      </ModalDialog>

      <ConfirmDialog
        isOpen={Boolean(confirmDeleteCode)}
        title="Xóa biểu mẫu khỏi danh mục?"
        description={`Bạn có chắc muốn xóa biểu mẫu ${confirmDeleteCode || ''}?`}
        confirmLabel="Xóa biểu mẫu"
        onCancel={() => setConfirmDeleteCode(null)}
        onConfirm={() => {
          if (confirmDeleteCode && user) {
            deleteFormCatalogItem(confirmDeleteCode, user);
            Utils.showToast(`Đã xóa biểu mẫu ${confirmDeleteCode}.`, 'success');
          }
          setConfirmDeleteCode(null);
        }}
      />
    </div>
  );
};
