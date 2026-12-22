// ==========================================================================
// APAG-SIS-Unified | URL Sanitization & Safe Link Helpers
// ==========================================================================

export function sanitizeExternalHref(rawUrl: unknown): string {
  const clean = String(rawUrl || '').trim();
  if (!clean) return '';

  // Reject control chars or obfuscated schemes
  if (/[\x00-\x1f\x7f]/.test(clean)) return '';

  try {
    const parsed = new URL(clean, 'https://apag.edu.vn');
    const protocol = parsed.protocol.toLowerCase();
    if (protocol === 'https:' || protocol === 'http:') {
      // Only allow relative paths if input started with /
      if (!/^https?:\/\//i.test(clean) && !clean.startsWith('/')) {
        return '';
      }
      return clean.startsWith('/') ? clean : parsed.href;
    }
    return '';
  } catch {
    return '';
  }
}

export function isSafeLocalBlobUrl(rawUrl: unknown): boolean {
  const clean = String(rawUrl || '').trim();
  if (!clean || typeof window === 'undefined') return false;
  return clean.startsWith(`blob:${window.location.origin}/`);
}
