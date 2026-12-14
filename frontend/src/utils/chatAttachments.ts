/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type { ChatAttachmentKind, ChatAttachmentRecord } from '../types';
import type { AppLanguage as Language } from '../i18n/types';

export const MAX_CHAT_ATTACHMENTS_PER_MESSAGE = 5;

export const CLIENT_MAX_ATTACHMENT_BYTES: Record<ChatAttachmentKind, number> = {
  image: 10 * 1024 * 1024,
  video: 25 * 1024 * 1024,
  file: 15 * 1024 * 1024,
};

export const IMAGE_ACCEPT_ATTR = 'image/jpeg,image/png,image/webp,image/gif,image/avif,.jpg,.jpeg,.png,.webp,.gif,.avif';
export const VIDEO_ACCEPT_ATTR = 'video/mp4,video/webm,video/quicktime,video/3gpp,video/ogg,.mp4,.m4v,.webm,.mov,.3gp,.ogv';
export const FILE_ACCEPT_ATTR =
  '.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.csv,.rtf,.zip,.odt,.ods,.mp3,.m4a,.wav,.ogg';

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
  '.sh',
  '.bat',
  '.cmd',
  '.ps1',
  '.exe',
  '.dll',
  '.msi',
  '.apk',
  '.jar',
  '.xml',
]);

const IMAGE_EXTS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.gif', '.avif']);
const VIDEO_EXTS = new Set(['.mp4', '.m4v', '.webm', '.mov', '.3gp', '.ogv']);
const FILE_EXTS = new Set([
  '.pdf',
  '.doc',
  '.docx',
  '.xls',
  '.xlsx',
  '.ppt',
  '.pptx',
  '.txt',
  '.csv',
  '.rtf',
  '.zip',
  '.odt',
  '.ods',
  '.mp3',
  '.m4a',
  '.wav',
  '.ogg',
  '.weba',
]);

export interface AttachmentUiCopy {
  attachTitle: string;
  photo: string;
  video: string;
  file: string;
  photoHint: string;
  videoHint: string;
  fileHint: string;
  uploading: string;
  download: string;
  openFull: string;
  close: string;
  remove: string;
  dropHint: string;
  maxCountErr: string;
  blockedTypeErr: string;
  unsupportedTypeErr: string;
  emptyFileErr: string;
  tooLargeErr: (maxMb: number) => string;
  uploadFailedErr: string;
  previewImage: string;
  previewVideo: string;
  previewFiles: (count: number) => string;
}

export function getAttachmentUiCopy(lang: Language): AttachmentUiCopy {
  if (lang === 'ru') {
    return {
      attachTitle: 'Прикрепить файл, фото или видео',
      photo: 'Фото',
      video: 'Видео',
      file: 'Файл',
      photoHint: 'JPG, PNG, WebP · до 10 МБ',
      videoHint: 'MP4, WebM, MOV · до 25 МБ',
      fileHint: 'PDF, Word, Excel, ZIP · до 15 МБ',
      uploading: 'Загрузка...',
      download: 'Скачать',
      openFull: 'Открыть полностью',
      close: 'Закрыть',
      remove: 'Удалить вложение',
      dropHint: 'Отпустите файлы, чтобы прикрепить их к чату',
      maxCountErr: `В одном сообщении можно отправить не более ${MAX_CHAT_ATTACHMENTS_PER_MESSAGE} файлов.`,
      blockedTypeErr: 'Этот тип файла запрещён из соображений безопасности.',
      unsupportedTypeErr: 'Поддерживаются только изображения, видео и документы (PDF, Office, TXT, ZIP).',
      emptyFileErr: 'Нельзя отправить пустой файл.',
      tooLargeErr: (maxMb) => `Размер файла не должен превышать ${maxMb} МБ.`,
      uploadFailedErr: 'Не удалось загрузить файл.',
      previewImage: '📷 Фото',
      previewVideo: '🎬 Видео',
      previewFiles: (n) => `📎 ${n} файл(ов)`,
    };
  }
  if (lang === 'en') {
    return {
      attachTitle: 'Attach file, photo, or video',
      photo: 'Photo',
      video: 'Video',
      file: 'File',
      photoHint: 'JPG, PNG, WebP · up to 10 MB',
      videoHint: 'MP4, WebM, MOV · up to 25 MB',
      fileHint: 'PDF, Word, Excel, ZIP · up to 15 MB',
      uploading: 'Uploading...',
      download: 'Download',
      openFull: 'View full size',
      close: 'Close',
      remove: 'Remove attachment',
      dropHint: 'Drop files here to attach to chat',
      maxCountErr: `You can attach up to ${MAX_CHAT_ATTACHMENTS_PER_MESSAGE} files per message.`,
      blockedTypeErr: 'This file type is blocked for security reasons.',
      unsupportedTypeErr: 'Only images, videos, and documents (PDF, Office, TXT, ZIP) are supported.',
      emptyFileErr: 'Empty files cannot be uploaded.',
      tooLargeErr: (maxMb) => `File size must not exceed ${maxMb} MB.`,
      uploadFailedErr: 'Failed to upload attachment.',
      previewImage: '📷 Photo',
      previewVideo: '🎬 Video',
      previewFiles: (n) => `📎 ${n} attachments`,
    };
  }
  if (lang === 'kaa') {
    return {
      attachTitle: 'Fayl, súwret yamasa video qosıw',
      photo: 'Súwret',
      video: 'Video',
      file: 'Fayl',
      photoHint: 'JPG, PNG, WebP · 10 MB shekem',
      videoHint: 'MP4, WebM, MOV · 25 MB shekem',
      fileHint: 'PDF, Word, Excel, ZIP · 15 MB shekem',
      uploading: 'Júklenbekte...',
      download: 'Júklep alıw',
      openFull: 'Tolıq kóriw',
      close: 'Jabıw',
      remove: 'Óshiriw',
      dropHint: 'Chatqa qosıw ushın fayllardı usı jerge taslań',
      maxCountErr: `Bir xabarda eń kóbi ${MAX_CHAT_ATTACHMENTS_PER_MESSAGE} fayl jiberiw múmkin.`,
      blockedTypeErr: 'Qáwipsizlik sebepli bul túrdegi fayldı júklep bolmaydı.',
      unsupportedTypeErr: 'Tek súwret, video hám hújjetlerdi (PDF, Word, Excel, TXT, ZIP) júklew múmkin.',
      emptyFileErr: 'Bos fayldı júklep bolmaydı.',
      tooLargeErr: (maxMb) => `Fayl ólshemi ${maxMb} MB dan aspawı kerek.`,
      uploadFailedErr: 'Fayldı júklep bolmadı.',
      previewImage: '📷 Súwret',
      previewVideo: '🎬 Video',
      previewFiles: (n) => `📎 ${n} fayl`,
    };
  }
  return {
    attachTitle: 'Rasm, video yoki fayl biriktirish',
    photo: 'Rasm',
    video: 'Video',
    file: 'Fayl',
    photoHint: 'JPG, PNG, WebP · 10 MB gacha',
    videoHint: 'MP4, WebM, MOV · 25 MB gacha',
    fileHint: 'PDF, Word, Excel, ZIP · 15 MB gacha',
    uploading: 'Yuklanmoqda...',
    download: 'Yuklab olish',
    openFull: 'Kattalashtirib ko‘rish',
    close: 'Yopish',
    remove: 'Biriktirmani olib tashlash',
    dropHint: 'Chatga biriktirish uchun fayllarni shu yerga tashlang',
    maxCountErr: `Bitta xabarda ko‘pi bilan ${MAX_CHAT_ATTACHMENTS_PER_MESSAGE} ta fayl yuborish mumkin.`,
    blockedTypeErr: 'Xavfsizlik sababli bu turdagi faylni yuklab bo‘lmaydi.',
    unsupportedTypeErr: 'Faqat rasm, video yoki hujjat (PDF, Word, Excel, PowerPoint, TXT, ZIP) yuklash mumkin.',
    emptyFileErr: 'Bo‘sh faylni yuklab bo‘lmaydi.',
    tooLargeErr: (maxMb) => `Fayl hajmi ${maxMb} MB dan oshmasligi kerak.`,
    uploadFailedErr: 'Faylni yuklab bo‘lmadi.',
    previewImage: '📷 Rasm',
    previewVideo: '🎬 Video',
    previewFiles: (n) => `📎 ${n} ta fayl`,
  };
}

export function extractFileExtension(fileName: string): string {
  const clean = String(fileName || '').trim();
  const lastDot = clean.lastIndexOf('.');
  if (lastDot <= 0 || lastDot === clean.length - 1) return '';
  return clean.slice(lastDot).toLowerCase();
}

export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${Math.round(bytes)} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(bytes < 10 * 1024 ? 1 : 0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function getFileBadgeLabel(fileName: string, mimeType: string): string {
  const ext = extractFileExtension(fileName).replace(/^\./, '').toUpperCase();
  if (ext && ext.length <= 5) return ext;
  if (mimeType.includes('pdf')) return 'PDF';
  if (mimeType.includes('word')) return 'DOC';
  if (mimeType.includes('sheet') || mimeType.includes('excel')) return 'XLS';
  if (mimeType.includes('presentation') || mimeType.includes('powerpoint')) return 'PPT';
  if (mimeType.includes('zip')) return 'ZIP';
  if (mimeType.startsWith('audio/')) return 'AUDIO';
  return 'FILE';
}

export function validateClientAttachmentFile(
  file: { name: string; type: string; size: number },
  lang: Language = 'uz'
): { ok: true; kind: ChatAttachmentKind } | { ok: false; error: string } {
  const copy = getAttachmentUiCopy(lang);
  const ext = extractFileExtension(file.name);
  const mime = String(file.type || '')
    .split(';')[0]
    .trim()
    .toLowerCase();

  if (
    (ext && BLOCKED_EXTENSIONS.has(ext)) ||
    mime.includes('svg') ||
    mime.includes('html') ||
    mime.includes('javascript')
  ) {
    return { ok: false, error: copy.blockedTypeErr };
  }

  let kind: ChatAttachmentKind | null = null;
  if (
    (mime.startsWith('image/') && !mime.includes('svg')) ||
    (!mime && IMAGE_EXTS.has(ext))
  ) {
    kind = 'image';
  } else if (mime.startsWith('video/') || (!mime && VIDEO_EXTS.has(ext))) {
    kind = 'video';
  } else if (
    FILE_EXTS.has(ext) ||
    mime === 'application/pdf' ||
    mime.includes('word') ||
    mime.includes('excel') ||
    mime.includes('sheet') ||
    mime.includes('powerpoint') ||
    mime.includes('presentation') ||
    mime === 'text/plain' ||
    mime === 'text/csv' ||
    mime === 'application/zip' ||
    mime.startsWith('audio/')
  ) {
    kind = 'file';
  }

  if (!kind) {
    return { ok: false, error: copy.unsupportedTypeErr };
  }

  if (!Number.isFinite(file.size) || file.size <= 0) {
    return { ok: false, error: copy.emptyFileErr };
  }

  const maxBytes = CLIENT_MAX_ATTACHMENT_BYTES[kind];
  if (file.size > maxBytes) {
    return { ok: false, error: copy.tooLargeErr(Math.round(maxBytes / (1024 * 1024))) };
  }

  return { ok: true, kind };
}

export function formatAttachmentsPreview(
  attachments: ChatAttachmentRecord[] | undefined,
  lang: Language = 'uz'
): string {
  if (!Array.isArray(attachments) || attachments.length === 0) return '';
  const copy = getAttachmentUiCopy(lang);
  if (attachments.length === 1) {
    const first = attachments[0];
    if (first.kind === 'image') return copy.previewImage;
    if (first.kind === 'video') return copy.previewVideo;
    return `📎 ${first.fileName}`;
  }
  return copy.previewFiles(attachments.length);
}

export function isSafeMediaUrl(url: string): boolean {
  const trimmed = String(url || '').trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/api/chat-media/')) return true;
  if (trimmed.startsWith('blob:')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function appendDownloadFlag(url: string): string {
  if (!isSafeMediaUrl(url)) return '#';
  return url.includes('?') ? `${url}&download=1` : `${url}?download=1`;
}
