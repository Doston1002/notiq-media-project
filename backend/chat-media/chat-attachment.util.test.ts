/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'path';
import {
  buildAttachmentPreviewText,
  MAX_ATTACHMENT_BYTES,
  parseHttpRangeHeader,
  resolveConfinedUploadPath,
  sanitizeAttachmentFileName,
  sanitizeContentDispositionFilename,
  validateChatUpload,
} from './chat-attachment.util.ts';

const VALID_PNG_HEADER = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00]);
const VALID_JPEG_HEADER = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10]);
const VALID_PDF_HEADER = Buffer.from('%PDF-1.4\n1 0 obj\n<<>>\nendobj\n');

test('validateChatUpload accepts valid raster images, videos, and documents', () => {
  const png = validateChatUpload({
    originalName: 'mashq-rasm.png',
    mimeType: 'image/png',
    sizeBytes: 12000,
    buffer: VALID_PNG_HEADER,
  });
  assert.equal(png.ok, true);
  if (png.ok) {
    assert.equal(png.kind, 'image');
    assert.equal(png.mimeType, 'image/png');
    assert.equal(png.extension, '.png');
  }

  const mp4 = validateChatUpload({
    originalName: 'talaffuz_video.mp4',
    mimeType: 'video/mp4',
    sizeBytes: 3 * 1024 * 1024,
  });
  assert.equal(mp4.ok, true);
  if (mp4.ok) {
    assert.equal(mp4.kind, 'video');
    assert.equal(mp4.mimeType, 'video/mp4');
  }

  const pdf = validateChatUpload({
    originalName: 'hisobot.pdf',
    mimeType: 'application/pdf',
    sizeBytes: 50000,
    buffer: VALID_PDF_HEADER,
  });
  assert.equal(pdf.ok, true);
  if (pdf.ok) {
    assert.equal(pdf.kind, 'file');
    assert.equal(pdf.mimeType, 'application/pdf');
  }

  const mobileOctetDocx = validateChatUpload({
    originalName: 'dars_reja.docx',
    mimeType: 'application/octet-stream',
    sizeBytes: 24000,
  });
  assert.equal(mobileOctetDocx.ok, true);
  if (mobileOctetDocx.ok) {
    assert.equal(mobileOctetDocx.kind, 'file');
    assert.equal(mobileOctetDocx.extension, '.docx');
  }
});

test('validateChatUpload blocks dangerous file types, XSS vectors, and spoofed binaries', () => {
  const svg = validateChatUpload({
    originalName: 'icon.svg',
    mimeType: 'image/svg+xml',
    sizeBytes: 512,
    buffer: Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>'),
  });
  assert.equal(svg.ok, false);

  const html = validateChatUpload({
    originalName: 'evil.html',
    mimeType: 'text/html',
    sizeBytes: 256,
  });
  assert.equal(html.ok, false);

  const exe = validateChatUpload({
    originalName: 'setup.exe',
    mimeType: 'application/octet-stream',
    sizeBytes: 4096,
  });
  assert.equal(exe.ok, false);

  const spoofedPng = validateChatUpload({
    originalName: 'fake.png',
    mimeType: 'image/png',
    sizeBytes: 120,
    buffer: Buffer.from('<html><script>alert(1)</script></html>'),
  });
  assert.equal(spoofedPng.ok, false);

  const oversizedImage = validateChatUpload({
    originalName: 'huge.jpg',
    mimeType: 'image/jpeg',
    sizeBytes: MAX_ATTACHMENT_BYTES.image + 1,
    buffer: VALID_JPEG_HEADER,
  });
  assert.equal(oversizedImage.ok, false);
});

test('sanitizeAttachmentFileName strips path traversal and control characters', () => {
  assert.equal(sanitizeAttachmentFileName('../../etc/passwd'), 'passwd');
  assert.equal(sanitizeAttachmentFileName('C:\\Users\\test\\my:file?.pdf'), 'my_file_.pdf');
  assert.equal(sanitizeAttachmentFileName('   '), 'attachment');
});

test('resolveConfinedUploadPath prevents directory traversal outside base directory', () => {
  const base = path.resolve('/tmp/notiq-chat-uploads');
  const valid = resolveConfinedUploadPath(base, 'att-12345.png');
  assert.equal(valid, path.resolve(base, 'att-12345.png'));

  assert.equal(resolveConfinedUploadPath(base, '../secret.json'), null);
  assert.equal(resolveConfinedUploadPath(base, 'sub/att-123.png'), null);
  assert.equal(resolveConfinedUploadPath(base, '..\\secret.json'), null);
  assert.equal(resolveConfinedUploadPath(base, ''), null);
});

test('parseHttpRangeHeader parses partial ranges cleanly and rejects unsatisfiable ones', () => {
  assert.equal(parseHttpRangeHeader(undefined, 1000), null);
  assert.deepEqual(parseHttpRangeHeader('bytes=0-499', 1000), {
    start: 0,
    end: 499,
    chunkSize: 500,
  });
  assert.deepEqual(parseHttpRangeHeader('bytes=500-', 1000), {
    start: 500,
    end: 999,
    chunkSize: 500,
  });
  assert.deepEqual(parseHttpRangeHeader('bytes=-200', 1000), {
    start: 800,
    end: 999,
    chunkSize: 200,
  });
  assert.equal(parseHttpRangeHeader('bytes=1500-2000', 1000), 'unsatisfiable');
  assert.equal(parseHttpRangeHeader('bytes=400-100', 1000), 'unsatisfiable');
});

test('buildAttachmentPreviewText and Content-Disposition helper format safely', () => {
  assert.equal(
    buildAttachmentPreviewText([
      {
        id: 'a1',
        kind: 'image',
        url: '/api/chat-media/a1',
        fileName: 'photo.jpg',
        mimeType: 'image/jpeg',
        sizeBytes: 1000,
      },
    ]),
    '📷 Rasm'
  );
  assert.equal(
    buildAttachmentPreviewText([
      {
        id: 'a2',
        kind: 'video',
        url: '/api/chat-media/a2',
        fileName: 'clip.mp4',
        mimeType: 'video/mp4',
        sizeBytes: 2000,
      },
    ]),
    '🎬 Video'
  );
  assert.equal(
    buildAttachmentPreviewText([
      {
        id: 'a3',
        kind: 'file',
        url: '/api/chat-media/a3',
        fileName: 'topshiriq.pdf',
        mimeType: 'application/pdf',
        sizeBytes: 5000,
      },
    ]),
    '📎 topshiriq.pdf'
  );
  assert.match(sanitizeContentDispositionFilename('hisobot "2026".pdf'), /filename=/);
});
