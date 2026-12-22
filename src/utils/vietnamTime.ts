// ==========================================================================
// APAG-SIS-Unified | Vietnam Timezone (UTC+7) Utilities
// Used uniformly by Collection Rounds & Training Score Periods
// ==========================================================================

const VN_OFFSET_MS = 7 * 60 * 60 * 1000;

export function toVietnamDateTimeLocalInput(isoOrDate: string | Date | null | undefined): string {
  if (!isoOrDate) return '';
  const ms = isoOrDate instanceof Date ? isoOrDate.getTime() : Date.parse(String(isoOrDate));
  if (!Number.isFinite(ms)) return '';
  const shifted = new Date(ms + VN_OFFSET_MS);
  const yyyy = shifted.getUTCFullYear();
  const mm = String(shifted.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(shifted.getUTCDate()).padStart(2, '0');
  const hh = String(shifted.getUTCHours()).padStart(2, '0');
  const mi = String(shifted.getUTCMinutes()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}T${hh}:${mi}`;
}

export function fromVietnamDateTimeLocalInput(localStr: string | null | undefined): string {
  const clean = String(localStr || '').trim();
  if (!clean) return '';
  // Accept YYYY-MM-DD or YYYY-MM-DDTHH:mm and anchor strictly to +07:00
  const normalized = /^\d{4}-\d{2}-\d{2}$/.test(clean) ? `${clean}T23:59:00+07:00` : `${clean.slice(0, 16)}:00+07:00`;
  const ms = Date.parse(normalized);
  if (!Number.isFinite(ms)) return '';
  return new Date(ms).toISOString();
}

export function formatVietnamDateTime(isoOrDate: string | Date | null | undefined): string {
  if (!isoOrDate) return '-';
  const ms = isoOrDate instanceof Date ? isoOrDate.getTime() : Date.parse(String(isoOrDate));
  if (!Number.isFinite(ms)) return '-';
  return new Intl.DateTimeFormat('vi-VN', {
    timeZone: 'Asia/Ho_Chi_Minh',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(new Date(ms));
}

export interface RoundStatusMeta {
  code: 'UPCOMING' | 'OPEN' | 'CLOSED' | 'INACTIVE';
  label: string;
  canSubmit: boolean;
  badgeClass: string;
  remainingText: string;
}

export function getCollectionRoundStatus(
  round: { startsAt?: string; endsAt?: string; isActive?: boolean },
  nowMs: number = Date.now()
): RoundStatusMeta {
  if (round.isActive === false) {
    return {
      code: 'INACTIVE',
      label: 'Đang tạm đóng',
      canSubmit: false,
      badgeClass: 'badge-outline',
      remainingText: 'Đợt thu đang tạm đóng',
    };
  }
  const startMs = Date.parse(round.startsAt || '');
  const endMs = Date.parse(round.endsAt || '');
  if (Number.isFinite(startMs) && nowMs < startMs) {
    return {
      code: 'UPCOMING',
      label: 'Sắp mở',
      canSubmit: false,
      badgeClass: 'badge-warning',
      remainingText: `Mở lúc ${formatVietnamDateTime(round.startsAt)}`,
    };
  }
  if (Number.isFinite(endMs) && nowMs > endMs) {
    return {
      code: 'CLOSED',
      label: 'Đã hết hạn',
      canSubmit: false,
      badgeClass: 'badge-danger',
      remainingText: 'Đã quá hạn nộp hồ sơ',
    };
  }
  const diffHours = Number.isFinite(endMs) ? Math.max(0, Math.floor((endMs - nowMs) / 3_600_000)) : 0;
  const days = Math.floor(diffHours / 24);
  const hours = diffHours % 24;
  return {
    code: 'OPEN',
    label: 'Đang mở nhận',
    canSubmit: true,
    badgeClass: 'badge-success',
    remainingText: Number.isFinite(endMs)
      ? days > 0
        ? `Còn ${days} ngày ${hours} giờ`
        : `Còn ${hours} giờ`
      : 'Đang mở',
  };
}

export function isTrainingPeriodOpen(
  period: { isOpen: boolean; startsAt?: string; endsAt?: string },
  nowMs: number = Date.now()
): boolean {
  if (!period.isOpen) return false;
  const startIso = period.startsAt?.includes('T') || period.startsAt?.includes('+') ? period.startsAt : fromVietnamDateTimeLocalInput(period.startsAt);
  const endIso = period.endsAt?.includes('T') || period.endsAt?.includes('+') ? period.endsAt : fromVietnamDateTimeLocalInput(period.endsAt);
  const startMs = startIso ? Date.parse(startIso) : NaN;
  const endMs = endIso ? Date.parse(endIso) : NaN;
  if (Number.isFinite(startMs) && nowMs < startMs) return false;
  if (Number.isFinite(endMs) && nowMs > endMs) return false;
  return true;
}
