// ==========================================================================
// APAG-SIS-Unified | Student Training Scores Page (Fixes MED-04)
// ==========================================================================

import React, { useEffect, useState } from 'react';
import { Award, Save, Lock } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useUnifiedStore } from '../../store/useUnifiedStore';
import { isTrainingPeriodOpen } from '../../utils/vietnamTime';
import { Utils } from '../../utils/utils';

export const StudentTrainingScores: React.FC = () => {
  const { user } = useAuth();
  const trainingPeriod = useUnifiedStore((s) => s.trainingPeriod);
  const trainingScores = useUnifiedStore((s) => s.trainingScores);
  const submitStudentTrainingScore = useUnifiedStore((s) => s.submitStudentTrainingScore);

  const [semesterCode, setSemesterCode] = useState(trainingPeriod.semesterCode);
  const myCode = (user?.studentId || user?.username || '').toUpperCase();
  const currentRecord = trainingScores.find(
    (t) => t.studentCode === myCode && t.semesterCode === semesterCode
  );

  const [selfScore, setSelfScore] = useState<string>('');
  const [selfNote, setSelfNote] = useState<string>('');
  const [evidenceUrl, setEvidenceUrl] = useState<string>('');

  // Hydrate inputs cleanly when switching semester or loading saved record (fixes MED-04)
  useEffect(() => {
    setSelfScore(currentRecord?.selfScore !== null && currentRecord?.selfScore !== undefined ? String(currentRecord.selfScore) : '');
    setSelfNote(currentRecord?.selfNote || '');
    setEvidenceUrl(currentRecord?.evidenceUrl || '');
  }, [semesterCode, currentRecord?.id]);

  const periodOpen = isTrainingPeriodOpen(trainingPeriod);
  const isLockedByReview = currentRecord?.status === 'ADVISOR_REVIEWED' || currentRecord?.status === 'PUBLISHED';

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    try {
      submitStudentTrainingScore({
        student: user,
        semesterCode,
        selfScore: Number(selfScore),
        selfNote,
        evidenceUrl,
      });
      Utils.showToast('Đã lưu phiếu tự đánh giá điểm rèn luyện!', 'success');
    } catch (err) {
      Utils.showToast((err as Error)?.message || 'Không thể lưu điểm rèn luyện.', 'error');
    }
  };

  return (
    <div className="unified-page-stack">
      <div className="unified-grid-3">
        <div className="metric-card">
          <span className="metric-label">Điểm tự đánh giá</span>
          <div className="metric-value">{currentRecord?.selfScore ?? '-'}</div>
        </div>
        <div className="metric-card">
          <span className="metric-label">Điểm CVHT / Khoa duyệt</span>
          <div className="metric-value" style={{ color: 'var(--primary)' }}>
            {currentRecord?.facultyScore ?? currentRecord?.advisorScore ?? '-'}
          </div>
        </div>
        <div className="metric-card">
          <span className="metric-label">Xếp loại rèn luyện</span>
          <div className="metric-value" style={{ color: 'var(--success)' }}>
            {currentRecord?.classification || 'Chưa xếp loại'}
          </div>
        </div>
      </div>

      <form onSubmit={handleSave} className="minimal-card" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Award size={18} color="var(--primary)" />
            <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 700 }}>Phiếu tự đánh giá điểm rèn luyện</h3>
          </div>
          <select className="form-control" style={{ maxWidth: '220px' }} value={semesterCode} onChange={(e) => setSemesterCode(e.target.value)}>
            <option value="HK1_2025_2026">HK1 (2025 - 2026)</option>
            <option value="HK2_2025_2026">HK2 (2025 - 2026)</option>
          </select>
        </div>

        {(!periodOpen || isLockedByReview) && (
          <div className="nested-card" style={{ padding: '10px 14px', display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--warning-text)' }}>
            <Lock size={16} />
            <span>
              {isLockedByReview
                ? 'Điểm rèn luyện kỳ này đã được Cố vấn/Khoa chốt duyệt.'
                : 'Cổng tự đánh giá điểm rèn luyện hiện đang đóng.'}
            </span>
          </div>
        )}

        <div className="unified-grid-2">
          <div>
            <label className="form-label" htmlFor="trn-self-score">Điểm tự chấm (0 – 100) *</label>
            <input
              id="trn-self-score"
              type="number"
              min={0}
              max={100}
              className="form-control"
              disabled={!periodOpen || isLockedByReview}
              value={selfScore}
              onChange={(e) => setSelfScore(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="form-label" htmlFor="trn-evidence">Liên kết minh chứng (Google Drive / URL)</label>
            <input
              id="trn-evidence"
              type="url"
              className="form-control"
              disabled={!periodOpen || isLockedByReview}
              placeholder="https://drive.google.com/..."
              value={evidenceUrl}
              onChange={(e) => setEvidenceUrl(e.target.value)}
            />
          </div>
        </div>

        <div>
          <label className="form-label" htmlFor="trn-note">Ghi chú hoạt động tham gia</label>
          <textarea
            id="trn-note"
            rows={3}
            className="form-control"
            disabled={!periodOpen || isLockedByReview}
            value={selfNote}
            onChange={(e) => setSelfNote(e.target.value)}
            placeholder="Liệt kê các hoạt động ngoại khóa, NCKH, phong trào lớp..."
          />
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button type="submit" className="btn btn-primary" disabled={!periodOpen || isLockedByReview}>
            <Save size={15} />
            <span>Lưu phiếu tự đánh giá</span>
          </button>
        </div>
      </form>
    </div>
  );
};
