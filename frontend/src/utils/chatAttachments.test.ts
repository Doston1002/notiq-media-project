/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import {
  appendDownloadFlag,
  CLIENT_MAX_ATTACHMENT_BYTES,
  formatAttachmentsPreview,
  formatFileSize,
  getFileBadgeLabel,
  isSafeMediaUrl,
  validateClientAttachmentFile,
} from './chatAttachments';

test('formatFileSize formats bytes, KB, and MB cleanly', () => {
  assert.equal(formatFileSize(0), '0 B');
  assert.equal(formatFileSize(512), '512 B');
  assert.equal(formatFileSize(2048), '2.0 KB');
  assert.equal(formatFileSize(150 * 1024), '150 KB');
  assert.equal(formatFileSize(3.5 * 1024 * 1024), '3.5 MB');
});

test('validateClientAttachmentFile allows images, videos, and documents and rejects unsafe files', () => {
  const img = validateClientAttachmentFile({ name: 'photo.jpg', type: 'image/jpeg', size: 1024 }, 'uz');
  assert.deepEqual(img, { ok: true, kind: 'image' });

  const vid = validateClientAttachmentFile({ name: 'lesson.mp4', type: 'video/mp4', size: 1024 * 1024 }, 'en');
  assert.deepEqual(vid, { ok: true, kind: 'video' });

  const pdf = validateClientAttachmentFile({ name: 'plan.pdf', type: 'application/pdf', size: 50000 }, 'ru');
  assert.deepEqual(pdf, { ok: true, kind: 'file' });

  const svg = validateClientAttachmentFile({ name: 'xss.svg', type: 'image/svg+xml', size: 500 }, 'uz');
  assert.equal(svg.ok, false);

  const html = validateClientAttachmentFile({ name: 'page.html', type: 'text/html', size: 500 }, 'uz');
  assert.equal(html.ok, false);

  const hugeVid = validateClientAttachmentFile(
    { name: 'huge.mp4', type: 'video/mp4', size: CLIENT_MAX_ATTACHMENT_BYTES.video + 10 },
    'uz'
  );
  assert.equal(hugeVid.ok, false);
});

test('safe media URL check blocks javascript: and appends download query cleanly', () => {
  assert.equal(isSafeMediaUrl('/api/chat-media/att-1?mt=abc'), true);
  assert.equal(isSafeMediaUrl('javascript:alert(1)'), false);
  assert.equal(isSafeMediaUrl('data:text/html,<script>alert(1)</script>'), false);

  assert.equal(appendDownloadFlag('/api/chat-media/att-1'), '/api/chat-media/att-1?download=1');
  assert.equal(appendDownloadFlag('/api/chat-media/att-1?mt=abc'), '/api/chat-media/att-1?mt=abc&download=1');
  assert.equal(appendDownloadFlag('javascript:void(0)'), '#');
});

test('formatAttachmentsPreview and getFileBadgeLabel work across languages', () => {
  assert.equal(getFileBadgeLabel('report.pdf', 'application/pdf'), 'PDF');
  assert.equal(
    formatAttachmentsPreview(
      [{ id: '1', kind: 'image', url: '/api/chat-media/1', fileName: 'a.png', mimeType: 'image/png', sizeBytes: 100 }],
      'en'
    ),
    '📷 Photo'
  );
  assert.equal(
    formatAttachmentsPreview(
      [
        { id: '1', kind: 'image', url: '/api/chat-media/1', fileName: 'a.png', mimeType: 'image/png', sizeBytes: 100 },
        { id: '2', kind: 'file', url: '/api/chat-media/2', fileName: 'b.pdf', mimeType: 'application/pdf', sizeBytes: 200 },
      ],
      'uz'
    ),
    '📎 2 ta fayl'
  );
});
