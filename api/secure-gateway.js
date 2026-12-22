// ==========================================================================
// APAG-SIS-Unified | Hardened Vercel Serverless Gateway: /api/secure-gateway
// Fixes CRIT-04 (cross-student Drive overwrite) & HIGH-06 (OOM/atob/whitelist)
// ==========================================================================

const ALLOWED_EXTENSIONS = new Set([
  '.pdf', '.doc', '.docx', '.xls', '.xlsx', '.ppt', '.pptx',
  '.jpg', '.jpeg', '.png', '.webp', '.zip', '.rar', '.txt',
]);

const uploadMap = new Map();

function checkUploadRateLimit(userId) {
  const now = Date.now();
  const prev = (uploadMap.get(userId) || []).filter((ts) => now - ts < 60_000);
  if (prev.length >= 6) return false;
  prev.push(now);
  uploadMap.set(userId, prev);
  return true;
}

function sniffSafeBase64(ext, rawB64) {
  const cleanB64 = String(rawB64 || '').replace(/^data:[^;]+;base64,/, '').trim();
  if (!cleanB64 || cleanB64.length % 4 === 1) {
    return { ok: false, reason: 'Dữ liệu Base64 không hợp lệ.' };
  }
  let bin = '';
  try {
    const sample = cleanB64.slice(0, 256);
    const aligned = sample.slice(0, sample.length - (sample.length % 4));
    bin = aligned ? atob(aligned) : '';
  } catch {
    return { ok: false, reason: 'Không thể giải mã nội dung Base64.' };
  }

  if (bin.startsWith('MZ') || bin.startsWith('\x7FELF') || bin.startsWith('#!')) {
    return { ok: false, reason: 'Phát hiện tệp thực thi nguy hiểm.' };
  }
  const trimmed = bin.replace(/^[\x00-\x20\uFEFF]+/, '').toLowerCase();
  if (
    trimmed.startsWith('<script') ||
    trimmed.startsWith('<!doctype html') ||
    trimmed.startsWith('<html') ||
    trimmed.startsWith('<svg') ||
    trimmed.startsWith('<?xml')
  ) {
    return { ok: false, reason: 'Từ chối tệp chứa mã HTML/XML/SVG.' };
  }
  if (ext === '.pdf' && !bin.startsWith('%PDF-')) {
    return { ok: false, reason: 'Tệp PDF không hợp lệ.' };
  }
  return { ok: true, cleanB64 };
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'Method Not Allowed' });
  }

  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;
  const driveScriptUrl = process.env.GOOGLE_DRIVE_SCRIPT_URL;
  const bearer = String(req.headers?.authorization || '').replace(/^Bearer\s+/i, '').trim();

  if (!supabaseUrl || !supabaseAnonKey || !bearer) {
    return res.status(401).json({ ok: false, error: 'Thiếu xác thực phiên hoặc cấu hình máy chủ.' });
  }

  // Verify caller JWT & non-disabled profile
  const userRes = await fetch(`${supabaseUrl}/auth/v1/user`, {
    headers: { apikey: supabaseAnonKey, Authorization: `Bearer ${bearer}` },
  });
  if (!userRes.ok) {
    return res.status(401).json({ ok: false, error: 'Phiên đăng nhập không hợp lệ.' });
  }
  const authUser = await userRes.json();

  const profRes = await fetch(
    `${supabaseUrl}/rest/v1/profiles?select=id,username,full_name,role,class_code,is_disabled,must_change_password&id=eq.${encodeURIComponent(authUser.id)}&limit=1`,
    { headers: { apikey: supabaseAnonKey, Authorization: `Bearer ${bearer}` } }
  );
  const profiles = profRes.ok ? await profRes.json() : [];
  const profile = profiles?.[0];
  if (!profile || profile.is_disabled || profile.must_change_password) {
    return res.status(403).json({ ok: false, error: 'Tài khoản bị khóa hoặc chưa đổi mật khẩu lần đầu.' });
  }

  if (!checkUploadRateLimit(authUser.id)) {
    return res.status(429).json({ ok: false, error: 'Tần suất tải tệp quá nhanh, vui lòng đợi 1 phút.' });
  }

  const body = req.body || {};
  if (!driveScriptUrl) {
    return res.status(503).json({ ok: false, error: 'Chưa cấu hình GOOGLE_DRIVE_SCRIPT_URL trên máy chủ.' });
  }

  const mssv = String(profile.username || '').trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
  const lockedClass = profile.role === 'SINH_VIEN' ? String(profile.class_code || 'CHUA_XEP_LOP') : String(body.classCode || 'KHOA');
  const rawFiles = Array.isArray(body.files) ? body.files.slice(0, 10) : [];
  const safeFiles = [];

  for (const f of rawFiles) {
    const rawName = String(f?.name || 'file.pdf').replace(/[\\/:*?"<>|]+/g, '_').trim();
    const dotIdx = rawName.lastIndexOf('.');
    const ext = dotIdx >= 0 ? rawName.slice(dotIdx).toLowerCase() : '';
    if (!ALLOWED_EXTENSIONS.has(ext)) {
      return res.status(400).json({ ok: false, error: `Định dạng tệp "${ext}" không được phép.` });
    }
    const check = sniffSafeBase64(ext, f?.base64);
    if (!check.ok) {
      return res.status(400).json({ ok: false, error: check.reason });
    }
    const scopedName = rawName.toUpperCase().startsWith(`${mssv}_`) ? rawName : `${mssv}_${rawName}`;
    safeFiles.push({ name: scopedName, mimeType: f?.mimeType || 'application/octet-stream', base64: check.cleanB64 });
  }

  const upstreamRes = await fetch(driveScriptUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    signal: AbortSignal.timeout(15_000),
    body: JSON.stringify({
      action: body.action || 'COLLECTION_UPLOAD',
      classFolderName: lockedClass,
      studentCode: mssv,
      studentName: profile.full_name,
      files: safeFiles,
    }),
  });
  const data = await upstreamRes.json();
  return res.status(upstreamRes.ok ? 200 : 502).json(data);
}
