// ==========================================================================
// APAG-SIS-Unified | Advisor Step-1 Form Approval & Class Training Scores
// ==========================================================================

import React, { useMemo, useState } from 'react';
import { CheckCircle2, XCircle, Award, FileText } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useUnifiedStore } from '../../store/useUnifiedStore';
import type { FormSubmission } from '../../types';
import { ModalDialog } from '../../components/common/ModalDialog';
import { Utils } from '../../utils/utils';

export const AdvisorFormsAndTraining: React.FC = () => {
  const { user } = useAuth();
  const submissions = useUnifiedStore((s) => s.submissions);
  const advisorReviewSubmission = useUnifiedStore((s) => s.advisorReviewSubmission);
  const trainingScores = useUnifiedStore((s) => s.trainingScores);
  const staffReviewTrainingScore = useUnifiedStore((s) => s.staffReviewTrainingScore);

  const [tab, setTab] = useState<'forms' | 'training'>('forms');
  const [reviewing, setReviewing] = useState<FormSubmission | null>(null);
  const [advisorNote, setAdvisorNote] = useState('');
  const [busy, setBusy] = useState(false);

  const advisorClasses = useMemo(
    () => (user?.advisorClasses && user.advisorClasses.length > 0 ? user.advisorClasses : ['25HTTB01']),
    [user?.advisorClasses]
  );

  const classSubmissions = useMemo(
    () => submissions.filter((s) => advisorClasses.includes(s.classCode)),
    [submissions, advisorClasses]
  );

  const classTraining = useMemo(
    () => trainingScores.filter((t) => advisorClasses.includes(t.classCode)),
    [trainingScores, advisorClasses]
  );

  const handleOpenReview = (sub: FormSubmission) => {
    setReviewing(sub);
    setAdvisorNote(sub.advisorNote || '');
  };

  const handleDecision = async (decision: 'DA_DUYET' | 'TU_CHOI') => {
    if (!reviewing || !user) return;
    setBusy(true);
    try {
      await advisorReviewSubmission({ submissionId: reviewing.id, decision, note: advisorNote, actor: user });
      Utils.showToast(
        decision === 'DA_DUYET' ? 'Đã duyệt và chuyển hồ sơ lên Văn phòng Khoa.' : 'Đã từ chối hồ sơ.',
        'success'
      );
      setReviewing(null);
      setAdvisorNote('');
    } catch (err) {
      Utils.showToast((err as Error)?.message || 'Không thể xử lý hồ sơ.', 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="unified-page-stack">
      <div className="segmented-control" style={{ alignSelf: 'flex-start' }}>
        <button type="button" className={`segmented-btn ${tab === 'forms' ? 'active' : ''}`} onClick={() => setTab('forms')}>
          Duyệt đơn Bước 1 ({classSubmissions.filter((s) => s.currentStep === 'CHO_CVHT').length} chờ)
        </button>
        <button type="button" className={`segmented-btn ${tab === 'training' ? 'active' : ''}`} onClick={() => setTab('training')}>
          Điểm rèn luyện lớp ({classTraining.length})
        </button>
      </div>

      {tab === 'forms' ? (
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
                {classSubmissions.map((sub) => (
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
                      <span className={`badge ${sub.currentStep === 'CHO_CVHT' ? 'badge-warning' : 'badge-primary'}`}>
                        {sub.currentStep}
                      </span>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <button type="button" className="btn btn-primary btn-sm" onClick={() => handleOpenReview(sub)}>
                        <FileText size={14} />
                        <span>{sub.currentStep === 'CHO_CVHT' ? 'Rà soát & Duyệt' : 'Xem chi tiết'}</span>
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
                  <th>Sinh viên</th>
                  <th>Học kỳ</th>
                  <th>SV tự chấm</th>
                  <th>CVHT chấm</th>
                  <th>Tổng điểm</th>
                  <th style={{ textAlign: 'right' }}>Cập nhật</th>
                </tr>
              </thead>
              <tbody>
                {classTraining.map((t) => (
                  <tr key={t.id}>
                    <td>
                      <strong>{t.studentName}</strong>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{t.studentCode}</div>
                    </td>
                    <td>{t.semesterCode}</td>
                    <td>{t.selfScore ?? '-'}</td>
                    <td>{t.advisorScore ?? '-'}</td>
                    <td><strong>{t.finalScore}</strong> ({t.classification})</td>
                    <td style={{ textAlign: 'right' }}>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => {
                          if (!user) return;
                          const next = window.prompt(`Nhập điểm CVHT chấm cho ${t.studentName} (0-100):`, String(t.advisorScore ?? t.selfScore ?? 80));
                          if (next === null) return;
                          staffReviewTrainingScore({
                            studentCode: t.studentCode,
                            studentName: t.studentName,
                            classCode: t.classCode,
                            semesterCode: t.semesterCode,
                            score: Number(next),
                            note: 'CVHT đã rà soát',
                            actor: user,
                          });
                          Utils.showToast('Đã cập nhật điểm rèn luyện!', 'success');
                        }}
                      >
                        <Award size={14} />
                        <span>Chấm điểm</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <ModalDialog isOpen={Boolean(reviewing)} onClose={() => !busy && setReviewing(null)} disableClose={busy} titleId="adv-review-title">
        {reviewing && (
          <div style={{ padding: '22px 24px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <h3 id="adv-review-title" style={{ margin: 0, fontSize: '1.0625rem', fontWeight: 700 }}>
              {reviewing.formCode} — {reviewing.studentName} ({reviewing.studentCode})
            </h3>
            <div className="nested-card" style={{ padding: '12px', fontSize: '0.875rem' }}>{reviewing.reason}</div>

            {reviewing.currentStep === 'CHO_CVHT' ? (
              <>
                <div>
                  <label className="form-label" htmlFor="adv-note">Nhận xét của Cố vấn học tập</label>
                  <textarea id="adv-note" rows={3} className="form-control" value={advisorNote} onChange={(e) => setAdvisorNote(e.target.value)} />
                </div>
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                  <button type="button" className="btn btn-danger" disabled={busy} onClick={() => handleDecision('TU_CHOI')}>
                    <XCircle size={15} />
                    <span>Từ chối</span>
                  </button>
                  <button type="button" className="btn btn-primary" disabled={busy} onClick={() => handleDecision('DA_DUYET')}>
                    <CheckCircle2 size={15} />
                    <span>Duyệt &amp; Chuyển Khoa</span>
                  </button>
                </div>
              </>
            ) : (
              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setReviewing(null)}>Đóng</button>
              </div>
            )}
          </div>
        )}
      </ModalDialog>
    </div>
  );
};
