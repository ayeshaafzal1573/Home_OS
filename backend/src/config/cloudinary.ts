import { v2 as cloudinary } from 'cloudinary';
import { CloudinaryStorage } from 'multer-storage-cloudinary';
import multer from 'multer';
import { env } from './env';
import { logger } from '../utils/logger';

let configured = false;

function configureCloudinary() {
  if (configured) return;
  if (!env.CLOUDINARY_CLOUD_NAME || !env.CLOUDINARY_API_KEY || !env.CLOUDINARY_API_SECRET) {
    logger.warn('Cloudinary not configured. File uploads will fail.');
    return;
  }
  cloudinary.config({
    cloud_name: env.CLOUDINARY_CLOUD_NAME,
    api_key: env.CLOUDINARY_API_KEY,
    api_secret: env.CLOUDINARY_API_SECRET,
  });
  configured = true;
  logger.info('Cloudinary configured successfully');
}

function createStorage(folder: string) {
  configureCloudinary();
  return new CloudinaryStorage({
    cloudinary,
    params: async (_req, file) => ({
      folder: `homeos/${folder}`,
      public_id: `${folder}-${Date.now()}`,
      allowed_formats: ['jpg', 'jpeg', 'png', 'webp', 'pdf', 'doc', 'docx'],
      transformation: folder === 'avatars' ? [{ width: 300, height: 300, crop: 'fill', quality: 'auto' }] : undefined,
    }),
  });
}

export function createAvatarUpload() {
  const storage = createStorage('avatars');
  return multer({
    storage,
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter: (_req, file, cb) => {
      const allowed = ['.jpg', '.jpeg', '.png', '.webp'];
      const ext = require('path').extname(file.originalname).toLowerCase();
      cb(null, allowed.includes(ext));
    },
  });
}

export function createDocumentUpload() {
  const storage = createStorage('documents');
  return multer({
    storage,
    limits: { fileSize: 20 * 1024 * 1024 },
    fileFilter: (_req, file, cb) => {
      const allowed = ['.jpg', '.jpeg', '.png', '.webp', '.pdf', '.doc', '.docx'];
      const ext = require('path').extname(file.originalname).toLowerCase();
      cb(null, allowed.includes(ext));
    },
  });
}

export { cloudinary };
