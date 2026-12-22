import { describe, it, expect } from 'vitest';
import { sanitizeExternalHref, isSafeLocalBlobUrl } from '../src/security/safeUrl';
import { validatePasswordStrength, generateStrongTempPassword } from '../src/utils/passwordPolicy';
import {
  isFreshmanFirstSemester,
  validateGradeWeights,
  computeTrainingFinalScore,
  normalizeVietnameseNFC,
  buildStandardizedFileName,
} from '../src/utils/academicRules';
import { fromVietnamDateTimeLocalInput } from '../src/utils/vietnamTime';

describe('Security & Academic Rules', () => {
  it('sanitizeExternalHref chặn javascript:/data: và giữ https:', () => {
    expect(sanitizeExternalHref('javascript:alert(1)')).toBe('');
    expect(sanitizeExternalHref('data:text/html,<script>alert(1)</script>')).toBe('');
    expect(sanitizeExternalHref('https://apag.edu.vn/tin-tuc')).toBe('https://apag.edu.vn/tin-tuc');
  });

  it('isSafeLocalBlobUrl chỉ cho phép blob cùng origin', () => {
    expect(isSafeLocalBlobUrl('blob:https://evil.com/123')).toBe(false);
  });

  it('validatePasswordStrength & generateStrongTempPassword đạt chuẩn bảo mật', () => {
    expect(validatePasswordStrength('123456').valid).toBe(false);
    const temp = generateStrongTempPassword(12);
    expect(temp.length).toBeGreaterThanOrEqual(12);
    expect(validatePasswordStrength(temp).valid).toBe(true);
  });

  it('isFreshmanFirstSemester phân biệt đúng HK1 năm nhất vs HK1 năm 2-4 (HIGH-08)', () => {
    expect(isFreshmanFirstSemester('HK1_2025_2026', '2505HTTB012', '25HTTB01')).toBe(true);
    expect(isFreshmanFirstSemester('HK1_2026_2027', '2505HTTB012', '25HTTB01')).toBe(false);
  });

  it('validateGradeWeights bắt buộc tổng bằng đúng 100% (MED-03)', () => {
    expect(validateGradeWeights(10, 30, 60).valid).toBe(true);
    expect(validateGradeWeights(20, 30, 60).valid).toBe(false);
  });

  it('computeTrainingFinalScore luôn tính lại tổng điểm mới nhất (CRIT-07)', () => {
    const res = computeTrainingFinalScore({ selfScore: 70, advisorScore: 80, facultyScore: 92 });
    expect(res.finalScore).toBe(92);
    expect(res.classification).toBe('Xuất sắc');
  });

  it('normalizeVietnameseNFC chuẩn hóa chuỗi NFD sang NFC (LOW-01)', () => {
    const nfd = 'N\u01B0\u0303';
    expect(normalizeVietnameseNFC(nfd)).toBe('Nữ');
  });

  it('buildStandardizedFileName luôn ép tiền tố MSSV (CRIT-04)', () => {
    const name = buildStandardizedFileName('{HoTen}_{TenGoc}', {
      studentCode: '2505HTTB012',
      studentName: 'Trần Mạnh Hà',
      classCode: '25HTTB01',
      originalName: 'KhoaLuan.pdf',
    });
    expect(name.startsWith('2505HTTB012_')).toBe(true);
    expect(name.endsWith('.pdf')).toBe(true);
  });

  it('fromVietnamDateTimeLocalInput neo cứng múi giờ +07:00', () => {
    expect(fromVietnamDateTimeLocalInput('2026-12-20T23:59')).toBe('2026-12-20T16:59:00.000Z');
  });
});
