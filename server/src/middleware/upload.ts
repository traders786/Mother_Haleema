import multer from 'multer';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import sharp from 'sharp';
import { env } from '../config/env.js';

const ALLOWED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const ALLOWED_DOC_TYPES = new Set(['application/pdf']);

function ensureDir(dirPath: string) {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
}

ensureDir(env.UPLOAD_DIR);
ensureDir(path.join(env.UPLOAD_DIR, 'documents'));
ensureDir(path.join(env.UPLOAD_DIR, 'images'));

const memoryStorage = multer.memoryStorage();

export const uploadMiddleware = multer({
  storage: memoryStorage,
  limits: {
    fileSize: env.MAX_FILE_SIZE_BYTES,
  },
  fileFilter: (_req, file, cb) => {
    if (ALLOWED_IMAGE_TYPES.has(file.mimetype) || ALLOWED_DOC_TYPES.has(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Unsupported file type. Only PDF, JPG, PNG, and WebP files are allowed.'));
    }
  },
});

export async function saveUploadedFile(
  file: Express.Multer.File,
  subfolder: 'documents' | 'images' = 'documents'
): Promise<{ fileUrl: string; fileName: string; mimeType: string; fileSize: number }> {
  const id = crypto.randomUUID();
  const safeOriginal = file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_');

  if (ALLOWED_IMAGE_TYPES.has(file.mimetype)) {
    const outDir = path.join(env.UPLOAD_DIR, 'images');
    ensureDir(outDir);
    const outName = `${id}.webp`;
    const outPath = path.join(outDir, outName);

    const buffer = await sharp(file.buffer)
      .rotate()
      .resize({ width: 1920, withoutEnlargement: true })
      .webp({ quality: 82 })
      .toBuffer();

    await fs.promises.writeFile(outPath, buffer);
    return {
      fileUrl: `/uploads/images/${outName}`,
      fileName: safeOriginal,
      mimeType: 'image/webp',
      fileSize: buffer.length,
    };
  }

  // PDF Document
  const outDir = path.join(env.UPLOAD_DIR, subfolder);
  ensureDir(outDir);
  const outName = `${id}.pdf`;
  const outPath = path.join(outDir, outName);
  await fs.promises.writeFile(outPath, file.buffer);

  return {
    fileUrl: `/uploads/${subfolder}/${outName}`,
    fileName: safeOriginal,
    mimeType: file.mimetype,
    fileSize: file.buffer.length,
  };
}
