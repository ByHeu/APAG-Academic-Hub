// ==========================================================================
// APAG-SIS-Unified | Whitelist File Extension & Binary Magic-Bytes Validator
// ==========================================================================

export const ALLOWED_UPLOAD_EXTENSIONS = [
  '.pdf',
  '.doc',
  '.docx',
  '.xls',
  '.xlsx',
  '.ppt',
  '.pptx',
  '.jpg',
  '.jpeg',
  '.png',
  '.webp',
  '.zip',
  '.rar',
  '.txt',
] as const;

export interface FileValidationResult {
  valid: boolean;
  reason?: string;
}

function getExtension(fileName: string): string {
  const clean = String(fileName || '').trim().toLowerCase();
  const idx = clean.lastIndexOf('.');
  return idx >= 0 ? clean.slice(idx) : '';
}

function readHeaderBytes(file: File, length = 32): Promise<Uint8Array> {
  return new Promise((resolve, reject) => {
    const slice = file.slice(0, length);
    const reader = new FileReader();
    reader.onload = () => {
      resolve(new Uint8Array((reader.result as ArrayBuffer) || new ArrayBuffer(0)));
    };
    reader.onerror = () => reject(new Error('Không thể đọc dữ liệu tệp.'));
    reader.readAsArrayBuffer(slice);
  });
}

function startsWithBytes(bytes: Uint8Array, sig: number[]): boolean {
  if (bytes.length < sig.length) return false;
  return sig.every((b, i) => bytes[i] === b);
}

export async function validateFileSignature(
  file: File,
  allowedExtensions: readonly string[] = ALLOWED_UPLOAD_EXTENSIONS
): Promise<FileValidationResult> {
  if (!file) return { valid: false, reason: 'Tệp không hợp lệ.' };
  const ext = getExtension(file.name);
  const normalizedAllowed = new Set(allowedExtensions.map((e) => e.toLowerCase()));

  if (!ext || !normalizedAllowed.has(ext)) {
    return {
      valid: false,
      reason: `Định dạng "${ext || 'không xác định'}" không nằm trong danh sách cho phép.`,
    };
  }

  let bytes: Uint8Array;
  try {
    bytes = await readHeaderBytes(file, 64);
  } catch {
    return { valid: false, reason: `Không thể kiểm tra chữ ký nhị phân của tệp "${file.name}".` };
  }

  if (bytes.length === 0) {
    return { valid: false, reason: `Tệp "${file.name}" rỗng (0 byte).` };
  }

  // Block PE/MZ, ELF, Shebang executables regardless of extension
  if (
    startsWithBytes(bytes, [0x4d, 0x5a]) || // MZ
    startsWithBytes(bytes, [0x7f, 0x45, 0x4c, 0x46]) || // ELF
    startsWithBytes(bytes, [0x23, 0x21]) // #!
  ) {
    return { valid: false, reason: `Phát hiện mã thực thi nguy hiểm trong tệp "${file.name}".` };
  }

  // Block HTML/SVG/XML disguised as documents
  const asciiHead = new TextDecoder('utf-8', { fatal: false })
    .decode(bytes)
    .replace(/^[\x00-\x20\uFEFF]+/, '')
    .toLowerCase();
  if (
    asciiHead.startsWith('<script') ||
    asciiHead.startsWith('<!doctype html') ||
    asciiHead.startsWith('<html') ||
    asciiHead.startsWith('<svg') ||
    asciiHead.startsWith('<?xml')
  ) {
    return { valid: false, reason: `Từ chối tệp "${file.name}" chứa mã HTML/XML/SVG.` };
  }

  if (ext === '.pdf' && !startsWithBytes(bytes, [0x25, 0x50, 0x44, 0x46, 0x2d])) {
    return { valid: false, reason: `Tệp "${file.name}" không đúng định dạng PDF chuẩn (%PDF-).` };
  }

  if (['.docx', '.xlsx', '.pptx', '.zip'].includes(ext) && !startsWithBytes(bytes, [0x50, 0x4b, 0x03, 0x04])) {
    return { valid: false, reason: `Tệp "${file.name}" không đúng cấu trúc OpenXML/ZIP.` };
  }

  if (ext === '.png' && !startsWithBytes(bytes, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) {
    return { valid: false, reason: `Tệp "${file.name}" không đúng chữ ký PNG.` };
  }

  if (['.jpg', '.jpeg'].includes(ext) && !startsWithBytes(bytes, [0xff, 0xd8, 0xff])) {
    return { valid: false, reason: `Tệp "${file.name}" không đúng chữ ký JPEG.` };
  }

  return { valid: true };
}

export async function validateFilesWithMagicBytes(
  files: File[],
  allowedExtensions: readonly string[] = ALLOWED_UPLOAD_EXTENSIONS
): Promise<{ validFiles: File[]; rejectedMessages: string[] }> {
  const validFiles: File[] = [];
  const rejectedMessages: string[] = [];
  for (const file of files) {
    const res = await validateFileSignature(file, allowedExtensions);
    if (res.valid) {
      validFiles.push(file);
    } else {
      rejectedMessages.push(res.reason || `Tệp "${file.name}" không hợp lệ.`);
    }
  }
  return { validFiles, rejectedMessages };
}
