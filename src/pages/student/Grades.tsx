// ==========================================================================
// APAG Student Grades Page Component (React + TypeScript)
// Exact 1:1 Restoration matching pages/student/grades.html & js/student/grades.js
// ==========================================================================

import React, { useState, useMemo } from 'react';
import { FileSpreadsheet, Printer } from 'lucide-react';
import { XLSX } from '../../utils/excelHelper';
import { Utils } from '../../utils/utils';

interface GradeRecord {
  courseCode: string;
  courseName: string;
  credits: number;
  semester: string;
  attendanceScore: number;
  midtermScore: number;
  finalScore: number;
  score10: number;
  letterGrade: string;
  gradePoint: number;
}

const APAG_STUDENT_GRADES: GradeRecord[] = [
  // HK1 (2022-2023)
  { courseCode: 'ISF0009', courseName: 'Giáo dục quốc phòng-an ninh', credits: 8, semester: 'HK1 2022-2023', attendanceScore: 9.0, midtermScore: 8.5, finalScore: 8.5, score10: 8.5, letterGrade: 'A', gradePoint: 4.0 },
  { courseCode: 'CHUANNN', courseName: 'NLNN bậc 3/6 khung năng lực ngoại ngữ của VN', credits: 3, semester: 'HK1 2022-2023', attendanceScore: 9.5, midtermScore: 9.0, finalScore: 9.0, score10: 9.0, letterGrade: 'A', gradePoint: 4.0 },
  { courseCode: 'CHUANTH', courseName: 'Chuẩn kỹ năng sử dụng CNTT cơ bản', credits: 3, semester: 'HK1 2022-2023', attendanceScore: 10.0, midtermScore: 9.5, finalScore: 9.5, score10: 9.5, letterGrade: 'A+', gradePoint: 4.0 },
  { courseCode: 'ISFI25-1005', courseName: 'Khởi nghiệp và đổi mới sáng tạo', credits: 3, semester: 'HK1 2022-2023', attendanceScore: 8.5, midtermScore: 8.0, finalScore: 8.2, score10: 8.2, letterGrade: 'B+', gradePoint: 3.5 },

  // HK2 (2022-2023)
  { courseCode: 'ISF0010', courseName: 'Giáo dục thể chất', credits: 3, semester: 'HK2 2022-2023', attendanceScore: 9.0, midtermScore: 8.0, finalScore: 8.0, score10: 8.0, letterGrade: 'B+', gradePoint: 3.5 },
  { courseCode: 'EMF25-1013', courseName: 'Marketing căn bản', credits: 3, semester: 'HK2 2022-2023', attendanceScore: 8.5, midtermScore: 7.5, finalScore: 7.8, score10: 7.8, letterGrade: 'B', gradePoint: 3.0 },
  { courseCode: 'ISFI25-1007', courseName: 'Cấu trúc máy tính và hệ điều hành', credits: 3, semester: 'HK2 2022-2023', attendanceScore: 9.0, midtermScore: 8.0, finalScore: 8.5, score10: 8.4, letterGrade: 'B+', gradePoint: 3.5 },
  { courseCode: 'LIF0006', courseName: 'Xác suất và thống kê', credits: 3, semester: 'HK2 2022-2023', attendanceScore: 8.0, midtermScore: 7.0, finalScore: 7.6, score10: 7.5, letterGrade: 'B', gradePoint: 3.0 },
  { courseCode: 'ISF0004', courseName: 'Chủ nghĩa xã hội khoa học', credits: 2, semester: 'HK2 2022-2023', attendanceScore: 8.5, midtermScore: 8.0, finalScore: 8.0, score10: 8.0, letterGrade: 'B+', gradePoint: 3.5 },

  // HK1 (2023-2024)
  { courseCode: 'ISF0006', courseName: 'Lịch sử Đảng cộng sản Việt Nam', credits: 2, semester: 'HK1 2023-2024', attendanceScore: 9.0, midtermScore: 8.5, finalScore: 8.5, score10: 8.5, letterGrade: 'A', gradePoint: 4.0 },
  { courseCode: 'LIF1009', courseName: 'Phương pháp tính', credits: 3, semester: 'HK1 2023-2024', attendanceScore: 8.5, midtermScore: 8.0, finalScore: 8.0, score10: 8.0, letterGrade: 'B+', gradePoint: 3.5 },
  { courseCode: 'LIF1010', courseName: 'Tối ưu hóa', credits: 3, semester: 'HK1 2023-2024', attendanceScore: 8.5, midtermScore: 8.0, finalScore: 8.3, score10: 8.2, letterGrade: 'B+', gradePoint: 3.5 },
  { courseCode: 'LIF2019', courseName: 'Lập trình hướng đối tượng', credits: 3, semester: 'HK1 2023-2024', attendanceScore: 9.5, midtermScore: 8.5, finalScore: 8.8, score10: 8.8, letterGrade: 'A', gradePoint: 4.0 },
  { courseCode: 'LIF1006', courseName: 'Cấu trúc dữ liệu và giải thuật', credits: 3, semester: 'HK1 2023-2024', attendanceScore: 9.0, midtermScore: 8.5, finalScore: 8.5, score10: 8.5, letterGrade: 'A', gradePoint: 4.0 },
  { courseCode: 'ISFI25-2004', courseName: 'Ngôn ngữ lập trình Java', credits: 3, semester: 'HK1 2023-2024', attendanceScore: 9.0, midtermScore: 8.0, finalScore: 8.5, score10: 8.4, letterGrade: 'B+', gradePoint: 3.5 },

  // HK2 (2023-2024)
  { courseCode: 'LIF2023', courseName: 'Ngôn ngữ lập trình C#', credits: 3, semester: 'HK2 2023-2024', attendanceScore: 8.5, midtermScore: 8.0, finalScore: 8.0, score10: 8.0, letterGrade: 'B+', gradePoint: 3.5 },
  { courseCode: 'LIF2115', courseName: 'Lập trình Python', credits: 3, semester: 'HK2 2023-2024', attendanceScore: 9.5, midtermScore: 8.5, finalScore: 8.7, score10: 8.7, letterGrade: 'A', gradePoint: 4.0 },
  { courseCode: 'ISFI25-1006', courseName: 'Data-Driven Decision Making', credits: 3, semester: 'HK2 2023-2024', attendanceScore: 9.0, midtermScore: 8.5, finalScore: 8.5, score10: 8.5, letterGrade: 'A', gradePoint: 4.0 },
  { courseCode: 'SMF0003', courseName: 'Đạo đức và trách nhiệm xã hội', credits: 3, semester: 'HK2 2023-2024', attendanceScore: 9.0, midtermScore: 8.5, finalScore: 8.5, score10: 8.5, letterGrade: 'A', gradePoint: 4.0 },
  { courseCode: 'LIF2004', courseName: 'Hệ quản trị cơ sở dữ liệu', credits: 3, semester: 'HK2 2023-2024', attendanceScore: 8.5, midtermScore: 8.0, finalScore: 8.0, score10: 8.0, letterGrade: 'B+', gradePoint: 3.5 }
];

export const StudentGrades: React.FC = () => {
  const [selectedSemester, setSelectedSemester] = useState<string>('all');

  const filteredGrades = useMemo(() => {
    if (selectedSemester === 'all') return APAG_STUDENT_GRADES;
    return APAG_STUDENT_GRADES.filter(g => g.semester === selectedSemester);
  }, [selectedSemester]);

  const handleExportExcel = () => {
    try {
      const exportData = APAG_STUDENT_GRADES.map(g => ({
        'Mã HP': g.courseCode,
        'Tên học phần': g.courseName,
        'Số tín chỉ': g.credits,
        'Học kỳ': g.semester,
        'Điểm CC (10%)': g.attendanceScore,
        'Điểm GK (30%)': g.midtermScore,
        'Điểm CK (60%)': g.finalScore,
        'Điểm TB (Hệ 10)': g.score10,
        'Điểm chữ': g.letterGrade,
        'Điểm số (Hệ 4)': g.gradePoint,
        'Kết quả': g.gradePoint >= 2.0 ? 'Đạt' : 'Chưa đạt'
      }));

      const worksheet = XLSX.utils.json_to_sheet(exportData);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'BangDiem_TranManhHa');

      XLSX.writeFile(workbook, 'Bang_Diem_APAG_TranManhHa_2505HTTB001.xlsx');
      Utils.showToast('Đã xuất file bảng điểm Excel thành công!', 'success');
    } catch (err) {
      console.error(err);
      Utils.showToast('Lỗi khi xuất tệp Excel', 'danger');
    }
  };

  return (
    <div className="max-w-6xl mx-auto flex flex-col gap-4">
      {/* Unified Summary Card (Single Card combining Actions + 4 Academic Metrics) */}
      <div className="minimal-card p-0 overflow-hidden">
        <div className="h-1 w-full flex" aria-hidden="true">
          <span className="w-3/4 bg-brand-navy" />
          <span className="w-1/4 bg-brand-red" />
        </div>

        <div className="px-5 py-3.5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <h2 className="text-sm font-bold text-slate-900">Tổng quan kết quả học tập</h2>
            <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-brand-navyLight text-brand-navy border border-brand-navy/15">
              Chuẩn QĐ 458
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button type="button" className="btn btn-secondary btn-sm" onClick={handleExportExcel}>
              <FileSpreadsheet size={14} />
              <span>Xuất Excel (.xlsx)</span>
            </button>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => window.print()}>
              <Printer size={14} />
              <span>In bảng điểm</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-slate-200">
          <div className="p-4 sm:p-5 flex flex-col justify-between gap-1.5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              GPA Tích lũy (Hệ 4.0)
            </span>
            <div className="text-2xl font-extrabold text-brand-navy tabular-nums">
              3.24 <span className="text-sm font-semibold text-slate-400">/ 4.00</span>
            </div>
            <span className="text-xs text-slate-600 tabular-nums">Quy đổi hệ 10: ~8.12</span>
          </div>

          <div className="p-4 sm:p-5 flex flex-col justify-between gap-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Tín chỉ tích lũy
              </span>
              <span className="text-xs font-bold text-brand-navy tabular-nums">70.8%</span>
            </div>
            <div className="text-2xl font-extrabold text-slate-900 tabular-nums">
              85 <span className="text-sm font-semibold text-slate-400">/ 120 TC</span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-slate-100 overflow-hidden">
              <div className="h-full bg-brand-navy rounded-full" style={{ width: '70.8%' }} />
            </div>
          </div>

          <div className="p-4 sm:p-5 flex flex-col justify-between gap-1.5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Xếp loại học lực
            </span>
            <div className="text-2xl font-extrabold text-emerald-700">GIỎI</div>
            <span className="text-xs text-emerald-700 font-medium">Đạt chuẩn khen thưởng</span>
          </div>
        </div>
      </div>

      {/* Semester Filter Toolbar */}
      <div className="minimal-card mb-6 p-4">
        <div className="d-flex justify-between items-center flex-wrap gap-4" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div className="d-flex gap-2 flex-wrap items-center" style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            <span className="text-xs font-semibold text-muted uppercase">Chọn học kỳ:</span>
            <button 
              type="button" 
              className={`btn btn-sm ${selectedSemester === 'all' ? 'btn-primary active' : 'btn-secondary'}`}
              onClick={() => setSelectedSemester('all')}
            >
              Toàn khóa
            </button>
            <button 
              type="button" 
              className={`btn btn-sm ${selectedSemester === 'HK1 2022-2023' ? 'btn-primary active' : 'btn-secondary'}`}
              onClick={() => setSelectedSemester('HK1 2022-2023')}
            >
              HK1 (22-23)
            </button>
            <button 
              type="button" 
              className={`btn btn-sm ${selectedSemester === 'HK2 2022-2023' ? 'btn-primary active' : 'btn-secondary'}`}
              onClick={() => setSelectedSemester('HK2 2022-2023')}
            >
              HK2 (22-23)
            </button>
            <button 
              type="button" 
              className={`btn btn-sm ${selectedSemester === 'HK1 2023-2024' ? 'btn-primary active' : 'btn-secondary'}`}
              onClick={() => setSelectedSemester('HK1 2023-2024')}
            >
              HK1 (23-24)
            </button>
            <button 
              type="button" 
              className={`btn btn-sm ${selectedSemester === 'HK2 2023-2024' ? 'btn-primary active' : 'btn-secondary'}`}
              onClick={() => setSelectedSemester('HK2 2023-2024')}
            >
              HK2 (23-24)
            </button>
          </div>
          <div className="text-xs text-muted">Hiển thị {filteredGrades.length} học phần</div>
        </div>
      </div>

      {/* Grade Detail Table (Compact column spacing, no excessive whitespace) */}
      <div className="minimal-card" style={{ padding: '16px 20px', overflowX: 'auto' }}>
        <table className="minimal-table" style={{ width: '100%', borderCollapse: 'collapse', border: 'none', boxShadow: 'none' }}>
          <thead>
            <tr>
              <th style={{ textAlign: 'left', padding: '10px 12px', fontSize: '0.8125rem', whiteSpace: 'nowrap' }}>Mã HP</th>
              <th style={{ textAlign: 'left', width: '28%', padding: '10px 12px', fontSize: '0.8125rem' }}>Tên học phần</th>
              <th style={{ textAlign: 'center', padding: '10px 10px', fontSize: '0.8125rem', whiteSpace: 'nowrap' }}>Số TC</th>
              <th style={{ textAlign: 'center', padding: '10px 12px', fontSize: '0.8125rem', whiteSpace: 'nowrap' }}>Học kỳ</th>
              <th style={{ textAlign: 'center', padding: '10px 10px', fontSize: '0.8125rem', whiteSpace: 'nowrap' }}>CC (10%)</th>
              <th style={{ textAlign: 'center', padding: '10px 10px', fontSize: '0.8125rem', whiteSpace: 'nowrap' }}>GK (30%)</th>
              <th style={{ textAlign: 'center', padding: '10px 10px', fontSize: '0.8125rem', whiteSpace: 'nowrap' }}>CK (60%)</th>
              <th style={{ textAlign: 'center', padding: '10px 10px', fontSize: '0.8125rem', whiteSpace: 'nowrap' }}>TK (Hệ 10)</th>
              <th style={{ textAlign: 'center', padding: '10px 10px', fontSize: '0.8125rem', whiteSpace: 'nowrap' }}>Điểm chữ</th>
              <th style={{ textAlign: 'center', padding: '10px 10px', fontSize: '0.8125rem', whiteSpace: 'nowrap' }}>Hệ 4</th>
              <th style={{ textAlign: 'center', padding: '10px 10px', fontSize: '0.8125rem', whiteSpace: 'nowrap' }}>Kết quả</th>
            </tr>
          </thead>
          <tbody>
            {filteredGrades.length === 0 ? (
              <tr>
                <td colSpan={11} className="text-center py-6 text-muted" style={{ textAlign: 'center', padding: '24px', fontSize: '0.875rem' }}>
                  Không có dữ liệu điểm cho học kỳ này.
                </td>
              </tr>
            ) : (
              filteredGrades.map((g, idx) => {
                const isPassed = g.gradePoint >= 2.0;
                const badgeClass = isPassed ? 'badge-success' : 'badge-danger';
                const statusText = isPassed ? 'Đạt' : 'Chưa đạt';

                return (
                  <tr key={idx}>
                    <td style={{ textAlign: 'left', padding: '10px 12px', fontSize: '0.8125rem', whiteSpace: 'nowrap' }} className="font-mono font-semibold text-brand-navy">{g.courseCode}</td>
                    <td style={{ textAlign: 'left', padding: '10px 12px', fontSize: '0.875rem' }} className="font-medium text-main">{g.courseName}</td>
                    <td style={{ textAlign: 'center', padding: '10px 10px', fontSize: '0.875rem' }} className="tabular-nums"><strong>{g.credits}</strong></td>
                    <td style={{ textAlign: 'center', padding: '10px 12px', fontSize: '0.8125rem', whiteSpace: 'nowrap' }} className="tabular-nums">{g.semester}</td>
                    <td style={{ textAlign: 'center', padding: '10px 10px', fontSize: '0.875rem' }} className="tabular-nums">{g.attendanceScore.toFixed(1)}</td>
                    <td style={{ textAlign: 'center', padding: '10px 10px', fontSize: '0.875rem' }} className="tabular-nums">{g.midtermScore.toFixed(1)}</td>
                    <td style={{ textAlign: 'center', padding: '10px 10px', fontSize: '0.875rem' }} className="tabular-nums">{g.finalScore.toFixed(1)}</td>
                    <td style={{ textAlign: 'center', fontWeight: 'bold', padding: '10px 10px', fontSize: '0.875rem' }} className="tabular-nums">{g.score10.toFixed(1)}</td>
                    <td style={{ textAlign: 'center', padding: '10px 10px' }}><span className={`badge ${badgeClass}`} style={{ fontSize: '0.75rem' }}>{g.letterGrade}</span></td>
                    <td style={{ textAlign: 'center', fontWeight: 'bold', padding: '10px 10px', fontSize: '0.875rem' }} className="tabular-nums">{g.gradePoint.toFixed(1)}</td>
                    <td style={{ textAlign: 'center', padding: '10px 10px' }}><span className={`badge ${badgeClass}`} style={{ fontSize: '0.75rem' }}>{statusText}</span></td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
