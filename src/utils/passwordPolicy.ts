// ==========================================================================
// APAG-SIS-Unified | Password Policy & Strong Temp Password Generator
// ==========================================================================

export interface PasswordValidationResult {
  valid: boolean;
  score: number;
  errors: string[];
}

export function validatePasswordStrength(
  password: string,
  options: { username?: string; currentPassword?: string } = {}
): PasswordValidationResult {
  const pwd = String(password || '');
  const errors: string[] = [];
  let score = 0;

  if (pwd.length < 8) {
    errors.push('Mật khẩu phải có tối thiểu 8 ký tự.');
  } else {
    score += 1;
  }

  if (!/[A-Z]/.test(pwd)) {
    errors.push('Phải có ít nhất 1 chữ cái viết hoa (A–Z).');
  } else {
    score += 1;
  }

  if (!/[a-z]/.test(pwd)) {
    errors.push('Phải có ít nhất 1 chữ cái viết thường (a–z).');
  } else {
    score += 1;
  }

  if (!/[0-9]/.test(pwd)) {
    errors.push('Phải có ít nhất 1 chữ số (0–9).');
  } else {
    score += 1;
  }

  if (/[^A-Za-z0-9]/.test(pwd)) {
    score += 1;
  }

  const cleanUser = String(options.username || '').trim().toLowerCase();
  if (cleanUser && cleanUser.length >= 3 && pwd.toLowerCase().includes(cleanUser)) {
    errors.push('Mật khẩu không được chứa tên đăng nhập / MSSV.');
  }

  if (options.currentPassword && pwd === options.currentPassword) {
    errors.push('Mật khẩu mới không được trùng với mật khẩu hiện tại.');
  }

  return {
    valid: errors.length === 0,
    score: Math.min(5, score),
    errors,
  };
}

export function generateStrongTempPassword(length = 12): string {
  const upper = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  const lower = 'abcdefghijkmnopqrstuvwxyz';
  const digits = '23456789';
  const special = '@#$%&*!';
  const all = upper + lower + digits + special;

  const pick = (chars: string) => {
    if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
      const arr = new Uint32Array(1);
      crypto.getRandomValues(arr);
      return chars[arr[0] % chars.length];
    }
    return chars[Math.floor(Math.random() * chars.length)];
  };

  const result = [pick(upper), pick(lower), pick(digits), pick(special)];
  while (result.length < Math.max(10, length)) {
    result.push(pick(all));
  }
  return result.sort(() => Math.random() - 0.5).join('');
}
