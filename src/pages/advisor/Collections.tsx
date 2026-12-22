// ==========================================================================
// APAG-SIS-Unified | Advisor Class Collection Rounds Progress
// ==========================================================================

import React, { useMemo, useState } from 'react';
import { FileSpreadsheet } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useUnifiedStore } from '../../store/useUnifiedStore';
import { exportSheetsToXlsx } from '../../utils/excelHelper';
import { formatVietnamDateTime } from '../../utils/vietnamTime';
import { Utils } from '../../utils/utils';

export const AdvisorCollections: React.FC = () => {
  const { user } = useAuth();
  const rounds = useUnifiedStore((s) => s.collectionRounds);
  const submissions = useUnifiedStore((s) => s.collectionSubmissions);
  const roster = useUnifiedStore((s) => s.studentsRoster);
  const [selectedRoundId, setSelectedRoundId] = useState(rounds[0]?.id || '');

  const advisorClasses = useMemo(
    () => (user?.advisorClasses && user.advisorClasses.length > 0 ? user.advisorClasses : ['25HTTB01']),
    [user?.advisorClasses]
  );

  const classStudents = useMemo(
    () => roster.filter((st) => advisorClasses.includes(st.classCode)),
    [roster, advisorClasses]
  );

  const roundSubs = useMemo(
    () => submissions.filter((s) => s.roundId === selectedRoundId && advisorClasses.includes(s.classCode)),
    [submissions, selectedRoundId, advisorClasses]
  );

  const handleExport = async () => {
    const rows = classStudents.map((st, idx) => {
      const sub = roundSubs.find((s) => s.studentCode === st.username);
      return {
        STT: idx + 1,
        MSSV: st.username,
        HoTen: st.fullName,
        Lop: st.classCode,
        TrangThai: sub ? sub.status : 'CHUA_NOP',
        ThoiGianNop: sub ? formatVietnamDateTime(sub.submittedAt) : '-',
      };
    });
    await exportSheetsToXlsx([{ name: 'Tien_Do_Lop', rows }], `Tien_Do_Dot_Thu_${advisorClasses[0]}.xlsx`);
    Utils.showToast('Đã xuất báo cáo tiến độ đợt thu (.xlsx)!', 'success');
  };

  return (
    <div className="unified-page-stack">
      <div className="filter-card unified-toolbar">
        <select className="form-control" style={{ maxWidth: '420px' }} value={selectedRoundId} onChange={(e) => setSelectedRoundId(e.target.value)}>
          {rounds.map((r) => (
            <option key={r.id} value={r.id}>{r.code} — {r.title}</option>
          ))}
        </select>
        <button type="button" className="btn btn-primary btn-sm" onClick={handleExport}>
          <FileSpreadsheet size={15} />
          <span>Xuất Excel tiến độ lớp</span>
        </button>
      </div>

      <div className="minimal-card" style={{ padding: 0, overflow: 'hidden' }}>
        <div className="unified-table-wrap">
          <table className="unified-table">
            <thead>
              <tr>
                <th>MSSV</th>
                <th>Họ và tên</th>
                <th>Lớp</th>
                <th>Trạng thái</th>
                <th>Thời gian nộp</th>
              </tr>
            </thead>
            <tbody>
              {classStudents.map((st) => {
                const sub = roundSubs.find((s) => s.studentCode === st.username);
                return (
                  <tr key={st.username}>
                    <td style={{ fontFamily: 'var(--font-mono)', fontWeight: 700 }}>{st.username}</td>
                    <td>{st.fullName}</td>
                    <td>{st.classCode}</td>
                    <td>
                      <span className={`badge ${sub ? 'badge-success' : 'badge-danger'}`}>
                        {sub ? sub.status : 'Chưa nộp'}
                      </span>
                    </td>
                    <td>{sub ? formatVietnamDateTime(sub.submittedAt) : '-'}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
