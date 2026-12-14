/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import path from 'path';

export type ChatAttachmentKind = 'image' | 'video' | 'file';

export interface ChatAttachmentSummary {
  id: string;
  kind: ChatAttachmentKind;
  url: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  width?: number;
  height?: number;
  durationSec?: number;
}

export const MAX_ATTACHMENTS_PER_MESSAGE = 5;

export const MAX_ATTACHMENT_BYTES: Record<ChatAttachmentKind, number> = {
  image: 10 * 1024 * 1024, // 10 MB
  video: 25 * 1024 * 1024, // 25 MB
  file: 15 * 1024 * 1024, // 15 MB
};

export const HARD_UPLOAD_LIMIT_BYTES = 26 * 1024 * 1024; // 26 MB multer cap

const BLOCKED_EXTENSIONS = new Set([
  '.html',
  '.htm',
  '.xhtml',
  '.svg',
  '.svgz',
  '.js',
  '.mjs',
  '.cjs',
  '.ts',
  '.tsx',
  '.jsx',
  '.php',
  '.phtml',
  '.sh',
  '.bash',
  '.zsh',
  '.bat',
  '.cmd',
  '.ps1',
  '.exe',
  '.dll',
  '.msi',
  '.dmg',
  '.app',
  '.apk',
  '.jar',
  '.com',
  '.scr',
  '.vbs',
  '.xml',
  '.swf',
]);

interface AllowedSpec {
  kind: ChatAttachmentKind;
  canonicalMime: string;
  extensions: string[];
}

const ALLOWED_MIME_MAP: Record<string, AllowedSpec> = {
  // Raster images only (explicitly excludes SVG to prevent stored XSS)
  'image/jpeg': { kind: 'image', canonicalMime: 'image/jpeg', extensions: ['.jpg', '.jpeg'] },
  'image/jpg': { kind: 'image', canonicalMime: 'image/jpeg', extensions: ['.jpg', '.jpeg'] },
  'image/png': { kind: 'image', canonicalMime: 'image/png', extensions: ['.png'] },
  'image/webp': { kind: 'image', canonicalMime: 'image/webp', extensions: ['.webp'] },
  'image/gif': { kind: 'image', canonicalMime: 'image/gif', extensions: ['.gif'] },
  'image/avif': { kind: 'image', canonicalMime: 'image/avif', extensions: ['.avif'] },

  // Videos
  'video/mp4': { kind: 'video', canonicalMime: 'video/mp4', extensions: ['.mp4', '.m4v'] },
  'video/webm': { kind: 'video', canonicalMime: 'video/webm', extensions: ['.webm'] },
  'video/quicktime': { kind: 'video', canonicalMime: 'video/quicktime', extensions: ['.mov'] },
  'video/3gpp': { kind: 'video', canonicalMime: 'video/3gpp', extensions: ['.3gp'] },
  'video/ogg': { kind: 'video', canonicalMime: 'video/ogg', extensions: ['.ogv'] },

  // Documents & safe files
  'application/pdf': { kind: 'file', canonicalMime: 'application/pdf', extensions: ['.pdf'] },
  'application/msword': { kind: 'file', canonicalMime: 'application/msword', extensions: ['.doc'] },
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': {
    kind: 'file',
    canonicalMime: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    extensions: ['.docx'],
  },
  'application/vnd.ms-excel': {
    kind: 'file',
    canonicalMime: 'application/vnd.ms-excel',
    extensions: ['.xls'],
  },
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': {
    kind: 'file',
    canonicalMime: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    extensions: ['.xlsx'],
  },
  'application/vnd.ms-powerpoint': {
    kind: 'file',
    canonicalMime: 'application/vnd.ms-powerpoint',
    extensions: ['.ppt'],
  },
  'application/vnd.openxmlformats-officedocument.presentationml.presentation': {
    kind: 'file',
    canonicalMime: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    extensions: ['.pptx'],
  },
  'text/plain': { kind: 'file', canonicalMime: 'text/plain', extensions: ['.txt'] },
  'text/csv': { kind: 'file', canonicalMime: 'text/csv', extensions: ['.csv'] },
  'application/rtf': { kind: 'file', canonicalMime: 'application/rtf', extensions: ['.rtf'] },
  'application/zip': { kind: 'file', canonicalMime: 'application/zip', extensions: ['.zip'] },
  'application/x-zip-compressed': {
    kind: 'file',
    canonicalMime: 'application/zip',
    extensions: ['.zip'],
  },
  'application/vnd.oasis.opendocument.text': {
    kind: 'file',
    canonicalMime: 'application/vnd.oasis.opendocument.text',
    extensions: ['.odt'],
  },
  'application/vnd.oasis.opendocument.spreadsheet': {
    kind: 'file',
    canonicalMime: 'application/vnd.oasis.opendocument.spreadsheet',
    extensions: ['.ods'],
  },
  'audio/mpeg': { kind: 'file', canonicalMime: 'audio/mpeg', extensions: ['.mp3'] },
  'audio/mp4': { kind: 'file', canonicalMime: 'audio/mp4', extensions: ['.m4a'] },
  'audio/wav': { kind: 'file', canonicalMime: 'audio/wav', extensions: ['.wav'] },
  'audio/ogg': { kind: 'file', canonicalMime: 'audio/ogg', extensions: ['.ogg'] },
  'audio/webm': { kind: 'file', canonicalMime: 'audio/webm', extensions: ['.weba'] },
};

const EXTENSION_TO_SPEC: Record<string, AllowedSpec> = {};
for (const spec of Object.values(ALLOWED_MIME_MAP)) {
  for (const ext of spec.extensions) {
    if (!EXTENSION_TO_SPEC[ext]) {
      EXTENSION_TO_SPEC[ext] = spec;
    }
  }
}

export function sanitizeAttachmentFileName(rawName: string): string {
  const base = path
    .basename(String(rawName || '').replace(/\\/g, '/'))
    .replace(/[\x00-\x1f\x7f<>:"/\\|?*]+/g, '_')
    .replace(/\s+/g, ' ')
    .trim();

  if (!base || base === '.' || base === '..') {
    return 'attachment';
  }

  if (base.length <= 120) {
    return base;
  }

  const ext = path.extname(base).slice(0, 12);
  const stem = base.slice(0, Math.max(1, 120 - ext.length)).trim();
  return `${stem}${ext}`;
}

export function extractSafeExtension(fileName: string): string {
  const ext = path.extname(String(fileName || '')).toLowerCase();
  return /^\.[a-z0-9]{1,10}$/.test(ext) ? ext : '';
}

function bufferLooksLikeMarkup(buf: Buffer): boolean {
  const head = buf.subarray(0, 512).toString('utf8').trimStart().toLowerCase();
  return (
    head.startsWith('<!doctype html') ||
    head.startsWith('<html') ||
    head.startsWith('<svg') ||
    head.startsWith('<script') ||
    (head.startsWith('<?xml') && head.includes('<svg'))
  );
}

function matchesBinarySignature(canonicalMime: string, buf: Buffer): boolean {
  if (buf.length < 4) return false;
  switch (canonicalMime) {
    case 'image/png':
      return (
        buf.length >= 8 &&
        buf[0] === 0x89 &&
        buf[1] === 0x50 &&
        buf[2] === 0x4e &&
        buf[3] === 0x47
      );
    case 'image/jpeg':
      return buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
    case 'image/gif': {
      const hdr = buf.subarray(0, 6).toString('ascii');
      return hdr === 'GIF87a' || hdr === 'GIF89a';
    }
    case 'image/webp':
      return (
        buf.length >= 12 &&
        buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
        buf.subarray(8, 12).toString('ascii') === 'WEBP'
      );
    case 'application/pdf':
      return buf.subarray(0, 5).toString('ascii') === '%PDF-';
    default:
      return true;
  }
}

export interface ValidatedAttachmentResult {
  ok: true;
  kind: ChatAttachmentKind;
  mimeType: string;
  extension: string;
  fileName: string;
  sizeBytes: number;
}

export interface InvalidAttachmentResult {
  ok: false;
  error: string;
}

export function validateChatUpload(input: {
  originalName: string;
  mimeType?: string;
  sizeBytes: number;
  buffer?: Buffer;
}): ValidatedAttachmentResult | InvalidAttachmentResult {
  const cleanName = sanitizeAttachmentFileName(input.originalName);
  const ext = extractSafeExtension(cleanName);
  const rawMime = String(input.mimeType || '')
    .split(';')[0]
    .trim()
    .toLowerCase();

  if (ext && BLOCKED_EXTENSIONS.has(ext)) {
    return {
      ok: false,
      error: 'Xavfsizlik sababli bu turdagi faylni yuklab bo‘lmaydi',
    };
  }

  if (
    rawMime.includes('svg') ||
    rawMime.includes('html') ||
    rawMime.includes('javascript') ||
    rawMime.includes('ecmascript') ||
    rawMime.includes('x-msdownload')
  ) {
    return {
      ok: false,
      error: 'Xavfsizlik sababli bu turdagi faylni yuklab bo‘lmaydi',
    };
  }

  let spec: AllowedSpec | undefined = ALLOWED_MIME_MAP[rawMime];

  // Some mobile pickers send generic application/octet-stream — allow only if extension is explicitly allowlisted
  if (!spec && (!rawMime || rawMime === 'application/octet-stream') && ext) {
    spec = EXTENSION_TO_SPEC[ext];
  }

  if (!spec) {
    return {
      ok: false,
      error: 'Faqat rasm, video yoki hujjat (PDF, Word, Excel, PowerPoint, TXT, ZIP) yuklash mumkin',
    };
  }

  // If an extension was supplied, make sure it does not conflict with the resolved MIME family
  if (ext && !spec.extensions.includes(ext)) {
    const extSpec = EXTENSION_TO_SPEC[ext];
    if (!extSpec || extSpec.kind !== spec.kind) {
      return {
        ok: false,
        error: 'Fayl kengaytmasi uning formatiga mos kelmadi',
      };
    }
  }

  const sizeBytes = Number(input.sizeBytes);
  if (!Number.isFinite(sizeBytes) || sizeBytes <= 0) {
    return { ok: false, error: 'Bo‘sh faylni yuklab bo‘lmaydi' };
  }

  const maxBytes = MAX_ATTACHMENT_BYTES[spec.kind];
  if (sizeBytes > maxBytes) {
    const maxMb = Math.round(maxBytes / (1024 * 1024));
    return {
      ok: false,
      error: `Fayl hajmi ${maxMb} MB dan oshmasligi kerak`,
    };
  }

  if (input.buffer && input.buffer.length > 0) {
    if (spec.kind === 'image' || spec.kind === 'video' || spec.canonicalMime === 'application/pdf') {
      if (bufferLooksLikeMarkup(input.buffer)) {
        return {
          ok: false,
          error: 'Fayl tarkibi xavfsizlik tekshiruvidan o‘tmadi',
        };
      }
      if (!matchesBinarySignature(spec.canonicalMime, input.buffer)) {
        return {
          ok: false,
          error: 'Fayl formati shikastlangan yoki noto‘g‘ri',
        };
      }
    }
  }

  const resolvedExt = ext && spec.extensions.includes(ext) ? ext : spec.extensions[0] || '.bin';
  const finalName = ext ? cleanName : `${cleanName}${resolvedExt}`;

  return {
    ok: true,
    kind: spec.kind,
    mimeType: spec.canonicalMime,
    extension: resolvedExt,
    fileName: finalName,
    sizeBytes: Math.round(sizeBytes),
  };
}

/**
 * Ensures any resolved upload file path stays strictly inside the designated uploads directory.
 */
export function resolveConfinedUploadPath(baseDir: string, storedFileName: string): string | null {
  const safeName = String(storedFileName || '').trim();
  if (!safeName || safeName.includes('/') || safeName.includes('\\') || safeName.includes('..')) {
    return null;
  }
  if (!/^[a-zA-Z0-9._-]+$/.test(safeName)) {
    return null;
  }

  const resolvedBase = path.resolve(baseDir);
  const resolvedTarget = path.resolve(resolvedBase, safeName);
  const prefix = resolvedBase.endsWith(path.sep) ? resolvedBase : `${resolvedBase}${path.sep}`;
  if (!resolvedTarget.startsWith(prefix)) {
    return null;
  }
  return resolvedTarget;
}

export interface ParsedByteRange {
  start: number;
  end: number;
  chunkSize: number;
}

export function parseHttpRangeHeader(
  rangeHeader: string | undefined,
  fileSize: number
): ParsedByteRange | null | 'unsatisfiable' {
  if (!rangeHeader || typeof rangeHeader !== 'string') return null;
  if (!Number.isFinite(fileSize) || fileSize <= 0) return 'unsatisfiable';

  const trimmed = rangeHeader.trim();
  if (!trimmed.startsWith('bytes=')) return null;

  const firstSpec = trimmed.slice(6).split(',')[0]?.trim() || '';
  const match = /^(\d*)-(\d*)$/.exec(firstSpec);
  if (!match) return 'unsatisfiable';

  const [, rawStart, rawEnd] = match;
  let start: number;
  let end: number;

  if (!rawStart && !rawEnd) {
    return 'unsatisfiable';
  } else if (!rawStart) {
    // Suffix byte range: bytes=-500
    const suffixLen = Number(rawEnd);
    if (!Number.isFinite(suffixLen) || suffixLen <= 0) return 'unsatisfiable';
    start = Math.max(0, fileSize - suffixLen);
    end = fileSize - 1;
  } else {
    start = Number(rawStart);
    end = rawEnd ? Number(rawEnd) : fileSize - 1;
  }

  if (
    !Number.isInteger(start) ||
    !Number.isInteger(end) ||
    start < 0 ||
    start >= fileSize ||
    end < start
  ) {
    return 'unsatisfiable';
  }

  const clampedEnd = Math.min(end, fileSize - 1);
  return {
    start,
    end: clampedEnd,
    chunkSize: clampedEnd - start + 1,
  };
}

export function buildAttachmentPreviewText(attachments?: ChatAttachmentSummary[]): string {
  if (!Array.isArray(attachments) || attachments.length === 0) return '';
  if (attachments.length === 1) {
    const first = attachments[0];
    if (first.kind === 'image') return '📷 Rasm';
    if (first.kind === 'video') return '🎬 Video';
    return `📎 ${first.fileName || 'Fayl'}`;
  }
  const allImages = attachments.every((a) => a.kind === 'image');
  if (allImages) return `📷 ${attachments.length} ta rasm`;
  const allVideos = attachments.every((a) => a.kind === 'video');
  if (allVideos) return `🎬 ${attachments.length} ta video`;
  return `📎 ${attachments.length} ta fayl`;
}

export function sanitizeContentDispositionFilename(fileName: string): string {
  const clean = sanitizeAttachmentFileName(fileName).replace(/["\\;\r\n]/g, '_');
  const asciiFallback = clean.replace(/[^\x20-\x7e]/g, '_') || 'attachment';
  const encoded = encodeURIComponent(clean);
  return `filename="${asciiFallback}"; filename*=UTF-8''${encoded}`;
}
