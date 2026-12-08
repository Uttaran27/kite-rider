import { existsSync, mkdirSync } from 'node:fs';
import { extname, join } from 'node:path';

import { BadRequestException } from '@nestjs/common';
import multer from 'multer';

export const UPLOADS_DIR = join(process.cwd(), 'uploads');
export const MAX_PROOF_BYTES = 5 * 1024 * 1024;
export const ALLOWED_PROOF_MIME = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
]);

export function ensureUploadsDir() {
  if (!existsSync(UPLOADS_DIR)) {
    mkdirSync(UPLOADS_DIR, { recursive: true });
  }
}

export const proofStorage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    ensureUploadsDir();
    cb(null, UPLOADS_DIR);
  },
  filename: (_req, file, cb) => {
    const safeExt = extname(file.originalname).toLowerCase() || '.jpg';
    const allowedExt = ['.jpg', '.jpeg', '.png', '.webp'].includes(safeExt)
      ? safeExt
      : '.jpg';
    cb(null, `proof-${Date.now()}-${Math.round(Math.random() * 1e9)}${allowedExt}`);
  },
});

export function proofFileFilter(
  _req: unknown,
  file: { mimetype: string },
  cb: (error: Error | null, acceptFile: boolean) => void,
) {
  if (!ALLOWED_PROOF_MIME.has(file.mimetype)) {
    cb(
      new BadRequestException(
        'Only JPEG, PNG, or WebP images are allowed for proof of delivery.',
      ),
      false,
    );
    return;
  }
  cb(null, true);
}
