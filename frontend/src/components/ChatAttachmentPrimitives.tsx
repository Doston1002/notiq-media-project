/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  Download,
  FileArchive,
  FileAudio,
  FileSpreadsheet,
  FileText,
  Film,
  Image as ImageIcon,
  Loader2,
  Paperclip,
  X,
  ZoomIn,
} from 'lucide-react';
import type { ChatAttachmentKind, ChatAttachmentRecord } from '../types';
import type { AppLanguage as Language } from '../i18n/types';
import { resolveApiUrl } from '../utils/apiBase';
import { signChatAttachmentUrlApi } from '../services/authApi';
import {
  appendDownloadFlag,
  FILE_ACCEPT_ATTR,
  formatFileSize,
  getAttachmentUiCopy,
  getFileBadgeLabel,
  IMAGE_ACCEPT_ATTR,
  isSafeMediaUrl,
  VIDEO_ACCEPT_ATTR,
} from '../utils/chatAttachments';

export interface PendingChatAttachment {
  localId: string;
  fileName: string;
  sizeBytes: number;
  mimeType: string;
  kind: ChatAttachmentKind;
  previewUrl?: string;
  progress: number;
  status: 'uploading' | 'ready' | 'error';
  error?: string;
  uploaded?: ChatAttachmentRecord;
}

interface ChatAttachmentPickerProps {
  lang: Language;
  disabled?: boolean;
  onFilesSelected: (files: FileList | File[]) => void;
  compact?: boolean;
}

export const ChatAttachmentPicker: React.FC<ChatAttachmentPickerProps> = ({
  lang,
  disabled = false,
  onFilesSelected,
  compact = false,
}) => {
  const copy = getAttachmentUiCopy(lang);
  const [menuOpen, setMenuOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const imageInputRef = useRef<HTMLInputElement | null>(null);
  const videoInputRef = useRef<HTMLInputElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, [menuOpen]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      onFilesSelected(Array.from(files));
    }
    e.target.value = '';
    setMenuOpen(false);
  };

  return (
    <div ref={containerRef} className="relative shrink-0">
      <button
        type="button"
        disabled={disabled}
        onClick={() => setMenuOpen((prev) => !prev)}
        aria-label={copy.attachTitle}
        aria-expanded={menuOpen}
        aria-haspopup="menu"
        title={copy.attachTitle}
        data-testid="chat-attach-trigger"
        className={`flex items-center justify-center rounded-xl border transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
          compact ? 'w-11 h-11' : 'w-11 h-11'
        } ${
          menuOpen
            ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
            : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-indigo-50 hover:text-indigo-700 hover:border-indigo-200'
        }`}
      >
        <Paperclip className="w-5 h-5" />
      </button>

      {/* Hidden native file inputs for Photo, Video, and Document */}
      <input
        ref={imageInputRef}
        type="file"
        multiple
        accept={IMAGE_ACCEPT_ATTR}
        onChange={handleInputChange}
        className="hidden"
        data-testid="chat-input-image"
        aria-label={copy.photo}
      />
      <input
        ref={videoInputRef}
        type="file"
        multiple
        accept={VIDEO_ACCEPT_ATTR}
        onChange={handleInputChange}
        className="hidden"
        data-testid="chat-input-video"
        aria-label={copy.video}
      />
      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept={FILE_ACCEPT_ATTR}
        onChange={handleInputChange}
        className="hidden"
        data-testid="chat-input-file"
        aria-label={copy.file}
      />

      {menuOpen && (
        <div
          role="menu"
          className="absolute bottom-full left-0 mb-2 w-[280px] max-w-[calc(100vw-2rem)] rounded-2xl bg-white border border-slate-200 shadow-xl p-1.5 z-40"
        >
          <button
            type="button"
            role="menuitem"
            onClick={() => imageInputRef.current?.click()}
            data-testid="chat-attach-photo-btn"
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left hover:bg-emerald-50/80 transition-colors cursor-pointer"
          >
            <span className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
              <ImageIcon className="w-4 h-4" />
            </span>
            <span className="min-w-0">
              <span className="block text-sm font-bold text-slate-800 leading-tight">
                {copy.photo}
              </span>
              <span className="block text-[11px] font-medium text-slate-500 truncate">
                {copy.photoHint}
              </span>
            </span>
          </button>

          <button
            type="button"
            role="menuitem"
            onClick={() => videoInputRef.current?.click()}
            data-testid="chat-attach-video-btn"
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left hover:bg-indigo-50/80 transition-colors cursor-pointer"
          >
            <span className="w-9 h-9 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center shrink-0">
              <Film className="w-4 h-4" />
            </span>
            <span className="min-w-0">
              <span className="block text-sm font-bold text-slate-800 leading-tight">
                {copy.video}
              </span>
              <span className="block text-[11px] font-medium text-slate-500 truncate">
                {copy.videoHint}
              </span>
            </span>
          </button>

          <button
            type="button"
            role="menuitem"
            onClick={() => fileInputRef.current?.click()}
            data-testid="chat-attach-file-btn"
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left hover:bg-amber-50/80 transition-colors cursor-pointer"
          >
            <span className="w-9 h-9 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
              <FileText className="w-4 h-4" />
            </span>
            <span className="min-w-0">
              <span className="block text-sm font-bold text-slate-800 leading-tight">
                {copy.file}
              </span>
              <span className="block text-[11px] font-medium text-slate-500 truncate">
                {copy.fileHint}
              </span>
            </span>
          </button>
        </div>
      )}
    </div>
  );
};

interface PendingAttachmentBarProps {
  items: PendingChatAttachment[];
  lang: Language;
  onRemove: (localId: string) => void;
}

export const PendingAttachmentBar: React.FC<PendingAttachmentBarProps> = ({
  items,
  lang,
  onRemove,
}) => {
  if (items.length === 0) return null;
  const copy = getAttachmentUiCopy(lang);

  return (
    <div
      className="flex items-center gap-2.5 overflow-x-auto pb-2 mb-2 border-b border-slate-100"
      data-testid="pending-attachments-bar"
    >
      {items.map((item) => (
        <div
          key={item.localId}
          className={`relative flex items-center gap-2.5 rounded-xl border p-2 pr-8 shrink-0 max-w-[230px] ${
            item.status === 'error'
              ? 'bg-rose-50 border-rose-200'
              : 'bg-slate-50 border-slate-200'
          }`}
        >
          {item.kind === 'image' && item.previewUrl ? (
            <img
              src={item.previewUrl}
              alt={item.fileName}
              className="w-11 h-11 rounded-lg object-cover shrink-0 border border-slate-200 bg-white"
            />
          ) : item.kind === 'video' ? (
            <div className="w-11 h-11 rounded-lg bg-indigo-100 text-indigo-700 flex items-center justify-center shrink-0">
              <Film className="w-5 h-5" />
            </div>
          ) : (
            <div className="w-11 h-11 rounded-lg bg-amber-100 text-amber-800 flex items-center justify-center shrink-0 text-[10px] font-black">
              {getFileBadgeLabel(item.fileName, item.mimeType)}
            </div>
          )}

          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold text-slate-800 truncate">{item.fileName}</p>
            <p className="text-[11px] font-semibold text-slate-500 tabular-nums">
              {item.status === 'uploading'
                ? `${copy.uploading} ${item.progress}%`
                : item.status === 'error'
                  ? item.error || copy.uploadFailedErr
                  : formatFileSize(item.sizeBytes)}
            </p>
            {item.status === 'uploading' && (
              <div className="mt-1 h-1 w-full rounded-full bg-slate-200 overflow-hidden">
                <div
                  className="h-full bg-indigo-600 transition-all duration-150"
                  style={{ width: `${Math.max(8, item.progress)}%` }}
                />
              </div>
            )}
          </div>

          {item.status === 'uploading' && (
            <Loader2 className="w-3.5 h-3.5 text-indigo-600 animate-spin absolute bottom-2 right-2" />
          )}

          <button
            type="button"
            onClick={() => onRemove(item.localId)}
            aria-label={copy.remove}
            className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-white/90 border border-slate-200 text-slate-500 hover:text-rose-600 hover:border-rose-200 flex items-center justify-center cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
};

function renderDocumentIcon(mimeType: string, fileName: string) {
  const lower = `${mimeType} ${fileName}`.toLowerCase();
  if (lower.includes('zip') || lower.includes('archive')) {
    return <FileArchive className="w-5 h-5" />;
  }
  if (lower.includes('sheet') || lower.includes('excel') || lower.endsWith('.csv')) {
    return <FileSpreadsheet className="w-5 h-5" />;
  }
  if (mimeType.startsWith('audio/')) {
    return <FileAudio className="w-5 h-5" />;
  }
  return <FileText className="w-5 h-5" />;
}

interface AttachmentMediaItemProps {
  attachment: ChatAttachmentRecord;
  isMine: boolean;
  lang: Language;
  onOpenImage: (url: string, attachment: ChatAttachmentRecord) => void;
}

const AttachmentMediaItem: React.FC<AttachmentMediaItemProps> = ({
  attachment,
  isMine,
  lang,
  onOpenImage,
}) => {
  const copy = getAttachmentUiCopy(lang);
  const [resolvedUrl, setResolvedUrl] = useState<string>(() => resolveApiUrl(attachment.url));
  const [retriedSign, setRetriedSign] = useState(false);

  useEffect(() => {
    setResolvedUrl(resolveApiUrl(attachment.url));
    setRetriedSign(false);
  }, [attachment.id, attachment.url]);

  const handleMediaError = () => {
    if (retriedSign) return;
    setRetriedSign(true);
    signChatAttachmentUrlApi(attachment.id)
      .then((res) => {
        if (res?.url) {
          setResolvedUrl(resolveApiUrl(res.url));
        }
      })
      .catch(() => {
        // leave existing state
      });
  };

  if (!isSafeMediaUrl(resolvedUrl)) {
    return null;
  }

  const downloadHref = appendDownloadFlag(resolvedUrl);

  if (attachment.kind === 'image') {
    return (
      <div className="group relative overflow-hidden rounded-xl border border-black/10 bg-black/5">
        <button
          type="button"
          onClick={() => onOpenImage(resolvedUrl, attachment)}
          aria-label={`${copy.openFull}: ${attachment.fileName}`}
          className="block w-full text-left cursor-pointer focus:outline-none focus:ring-2 focus:ring-indigo-400 rounded-xl"
        >
          <img
            src={resolvedUrl}
            alt={attachment.fileName}
            loading="lazy"
            onError={handleMediaError}
            className="w-full max-h-64 min-h-[120px] object-cover transition-transform duration-200 group-hover:scale-[1.02]"
          />
          <span className="absolute bottom-2 right-2 w-8 h-8 rounded-lg bg-slate-900/65 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
            <ZoomIn className="w-4 h-4" />
          </span>
        </button>
      </div>
    );
  }

  if (attachment.kind === 'video') {
    return (
      <div
        className={`overflow-hidden rounded-xl border ${
          isMine ? 'border-white/20 bg-slate-950/30' : 'border-slate-200 bg-slate-950'
        }`}
      >
        <video
          src={resolvedUrl}
          controls
          playsInline
          preload="metadata"
          onError={handleMediaError}
          className="w-full max-h-64 bg-black rounded-t-xl"
        />
        <div
          className={`flex items-center justify-between gap-2 px-2.5 py-1.5 text-[11px] font-semibold ${
            isMine ? 'bg-indigo-700/60 text-indigo-50' : 'bg-slate-50 text-slate-600'
          }`}
        >
          <span className="truncate">{attachment.fileName}</span>
          <div className="flex items-center gap-2 shrink-0 tabular-nums">
            <span>{formatFileSize(attachment.sizeBytes)}</span>
            <a
              href={downloadHref}
              download={attachment.fileName}
              aria-label={`${copy.download}: ${attachment.fileName}`}
              className={`inline-flex items-center gap-1 underline-offset-2 hover:underline ${
                isMine ? 'text-white' : 'text-indigo-700'
              }`}
            >
              <Download className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <a
      href={downloadHref}
      download={attachment.fileName}
      className={`flex items-center gap-3 rounded-xl border px-3 py-2.5 transition-colors ${
        isMine
          ? 'bg-white/15 border-white/20 text-white hover:bg-white/20'
          : 'bg-slate-50 border-slate-200 text-slate-800 hover:bg-slate-100'
      }`}
    >
      <span
        className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
          isMine ? 'bg-white/20 text-white' : 'bg-amber-100 text-amber-800'
        }`}
      >
        {renderDocumentIcon(attachment.mimeType, attachment.fileName)}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-xs font-bold truncate">{attachment.fileName}</span>
        <span
          className={`block text-[11px] font-medium tabular-nums ${
            isMine ? 'text-indigo-100' : 'text-slate-500'
          }`}
        >
          {getFileBadgeLabel(attachment.fileName, attachment.mimeType)} ·{' '}
          {formatFileSize(attachment.sizeBytes)}
        </span>
      </span>
      <span
        className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
          isMine ? 'bg-white/15 text-white' : 'bg-white border border-slate-200 text-indigo-700'
        }`}
      >
        <Download className="w-4 h-4" />
      </span>
    </a>
  );
};

interface ChatMessageAttachmentsProps {
  attachments?: ChatAttachmentRecord[];
  isMine: boolean;
  lang: Language;
  onOpenImage: (url: string, attachment: ChatAttachmentRecord) => void;
}

export const ChatMessageAttachments: React.FC<ChatMessageAttachmentsProps> = ({
  attachments,
  isMine,
  lang,
  onOpenImage,
}) => {
  if (!Array.isArray(attachments) || attachments.length === 0) return null;

  const images = attachments.filter((a) => a.kind === 'image');
  const others = attachments.filter((a) => a.kind !== 'image');

  return (
    <div className="space-y-2 mb-1.5" data-testid="chat-message-attachments">
      {images.length > 0 && (
        <div
          className={`grid gap-1.5 ${
            images.length === 1 ? 'grid-cols-1' : 'grid-cols-2'
          }`}
        >
          {images.map((att) => (
            <AttachmentMediaItem
              key={att.id}
              attachment={att}
              isMine={isMine}
              lang={lang}
              onOpenImage={onOpenImage}
            />
          ))}
        </div>
      )}
      {others.length > 0 && (
        <div className="space-y-1.5">
          {others.map((att) => (
            <AttachmentMediaItem
              key={att.id}
              attachment={att}
              isMine={isMine}
              lang={lang}
              onOpenImage={onOpenImage}
            />
          ))}
        </div>
      )}
    </div>
  );
};

interface ChatImageLightboxProps {
  image: { url: string; attachment: ChatAttachmentRecord } | null;
  lang: Language;
  onClose: () => void;
}

export const ChatImageLightbox: React.FC<ChatImageLightboxProps> = ({
  image,
  lang,
  onClose,
}) => {
  const copy = getAttachmentUiCopy(lang);

  useEffect(() => {
    if (!image) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [image, onClose]);

  if (!image || !isSafeMediaUrl(image.url)) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={image.attachment.fileName}
      className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-sm flex flex-col items-center justify-center p-4"
      onClick={onClose}
      data-testid="chat-image-lightbox"
    >
      <div
        className="w-full max-w-4xl flex items-center justify-between gap-3 text-white mb-3"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="min-w-0">
          <p className="text-sm font-bold truncate">{image.attachment.fileName}</p>
          <p className="text-xs text-slate-300 tabular-nums">
            {formatFileSize(image.attachment.sizeBytes)}
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <a
            href={appendDownloadFlag(image.url)}
            download={image.attachment.fileName}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-bold text-white transition-colors"
          >
            <Download className="w-4 h-4" />
            {copy.download}
          </a>
          <button
            type="button"
            onClick={onClose}
            aria-label={copy.close}
            className="w-10 h-10 rounded-xl bg-white/15 hover:bg-white/25 text-white flex items-center justify-center cursor-pointer transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div
        className="max-w-5xl max-h-[82vh] flex items-center justify-center"
        onClick={(e) => e.stopPropagation()}
      >
        <img
          src={image.url}
          alt={image.attachment.fileName}
          className="max-w-full max-h-[80vh] rounded-2xl object-contain shadow-2xl border border-white/15"
        />
      </div>
    </div>
  );
};
