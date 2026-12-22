// ==========================================================================
// APAG-SIS-Unified | Academic Rules, Warning Logic & File Naming
// ==========================================================================

export function normalizeVietnameseNFC(value: unknown): string {
  return String(value ?? '').normalize('NFC').trim();
}

export function isFreshmanFirstSemester(
  semesterCode: string,
  studentCode = '',
  classCode = ''
): boolean {
  const sem = String(semesterCode || '').trim().toUpperCase();
  if (!sem.startsWith('HK1')) return false;

  const yearMatch = sem.match(/20(\d{2})/);
  const codeSource = String(classCode || studentCode || '').trim().toUpperCase();
  const cohortMatch = codeSource.match(/^K?(\d{2})/);

  if (yearMatch && cohortMatch) {
    return yearMatch[1] === cohortMatch[1];
  }
  return false;
}

export interface WarningThresholds {
  firstTermGpa: number; // Default 0.80
  nextTermGpa: number; // Default 1.00
  cumulativeYear1: number; // Default 1.20
  cumulativeYear2: number; // Default 1.40
  cumulativeYear3Plus: number; // Default 1.60
}

export const DEFAULT_WARNING_THRESHOLDS: WarningThresholds = {
  firstTermGpa: 0.8,
  nextTermGpa: 1.0,
  cumulativeYear1: 1.2,
  cumulativeYear2: 1.4,
  cumulativeYear3Plus: 1.6,
};

export function evaluateAcademicWarning(params: {
  semesterCode: string;
  studentCode: string;
  classCode?: string;
  semesterGpa: number;
  cumulativeGpa: number;
  studyYear?: number;
  isFirstSemester?: boolean;
  thresholds?: WarningThresholds;
}): { level: 'NONE' | 'MUC_1' | 'MUC_2'; reason: string } {
  const t = params.thresholds || DEFAULT_WARNING_THRESHOLDS;
  const isFirst =
    typeof params.isFirstSemester === 'boolean'
      ? params.isFirstSemester
      : isFreshmanFirstSemester(params.semesterCode, params.studentCode, params.classCode);

  const termLimit = isFirst ? t.firstTermGpa : t.nextTermGpa;
  const year = params.studyYear ?? 2;
  const cumLimit = year <= 1 ? t.cumulativeYear1 : year === 2 ? t.cumulativeYear2 : t.cumulativeYear3Plus;

  const reasons: string[] = [];
  if (params.semesterGpa < termLimit) {
    reasons.push(`GPA học kỳ (${params.semesterGpa.toFixed(2)}) < ${termLimit.toFixed(2)}`);
  }
  if (params.cumulativeGpa < cumLimit) {
    reasons.push(`CPA tích lũy (${params.cumulativeGpa.toFixed(2)}) < ${cumLimit.toFixed(2)}`);
  }

  if (reasons.length === 0) return { level: 'NONE', reason: '' };
  if (reasons.length === 2) return { level: 'MUC_2', reason: reasons.join(' và ') };
  return { level: 'MUC_1', reason: reasons[0] };
}

export function validateGradeWeights(attendance: number, midterm: number, finalExam: number): {
  valid: boolean;
  sum: number;
  error?: string;
} {
  const a = Number(attendance);
  const m = Number(midterm);
  const f = Number(finalExam);
  if (!Number.isFinite(a) || !Number.isFinite(m) || !Number.isFinite(f) || a < 0 || m < 0 || f < 0) {
    return { valid: false, sum: 0, error: 'Trọng số điểm phải là số không âm.' };
  }
  const sum = Math.round((a + m + f) * 100) / 100;
  if (sum !== 100) {
    return {
      valid: false,
      sum,
      error: `Tổng trọng số điểm (${sum}%) phải bằng đúng 100%.`,
    };
  }
  return { valid: true, sum };
}

export function computeTrainingFinalScore(record: {
  selfScore?: number | null;
  advisorScore?: number | null;
  facultyScore?: number | null;
}): { finalScore: number; classification: string } {
  const finalScore = Number(
    record.facultyScore ?? record.advisorScore ?? record.selfScore ?? 0
  );
  let classification = 'Kém';
  if (finalScore >= 90) classification = 'Xuất sắc';
  else if (finalScore >= 80) classification = 'Tốt';
  else if (finalScore >= 65) classification = 'Khá';
  else if (finalScore >= 50) classification = 'Trung bình';
  else if (finalScore >= 35) classification = 'Yếu';
  return { finalScore, classification };
}

export function buildStandardizedFileName(
  pattern: string,
  meta: {
    studentCode: string;
    studentName: string;
    classCode: string;
    originalName: string;
    index?: number;
  }
): string {
  const mssv = String(meta.studentCode || 'MSSV').trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
  const cleanName = normalizeVietnameseNFC(meta.studentName || 'SinhVien')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .replace(/[^A-Za-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
  const cls = String(meta.classCode || 'LOP').trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
  const dotIdx = meta.originalName.lastIndexOf('.');
  const ext = dotIdx >= 0 ? meta.originalName.slice(dotIdx).toLowerCase() : '.pdf';
  const baseOrig = (dotIdx >= 0 ? meta.originalName.slice(0, dotIdx) : meta.originalName)
    .replace(/[^A-Za-z0-9_-]+/g, '_')
    .slice(0, 32);

  let built = (pattern || '{MSSV}_{HoTen}_{Lop}_{TenGoc}')
    .replace(/\{MSSV\}/gi, mssv)
    .replace(/\{HoTen\}/gi, cleanName)
    .replace(/\{Lop\}/gi, cls)
    .replace(/\{TenGoc\}/gi, baseOrig);

  if (typeof meta.index === 'number' && meta.index > 0) {
    built = `${built}_${String(meta.index + 1).padStart(2, '0')}`;
  }
  // Security invariant: always enforce caller's MSSV prefix
  if (!built.toUpperCase().startsWith(`${mssv}_`) && !built.toUpperCase().startsWith(`${mssv}-`)) {
    built = `${mssv}_${built}`;
  }
  return `${built}${ext}`;
}
