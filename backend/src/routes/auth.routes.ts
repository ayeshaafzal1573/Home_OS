import { Router } from 'express';
import multer from 'multer';
import path from 'path';
import { authController } from '../controllers/auth.controller';
import { validate } from '../middlewares/validate';
import { authenticate } from '../middlewares/authenticate';

const storage = multer.diskStorage({
  destination: path.join(__dirname, '../../uploads'),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `avatar-${Date.now()}${ext}`);
  },
});
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowed = ['.jpg', '.jpeg', '.png', '.webp'];
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, allowed.includes(ext));
  },
});
import {
  registerSchema, loginSchema, refreshSchema,
  forgotPasswordSchema, verifyOTPSchema, resetPasswordSchema, changePasswordSchema,
} from '../validators/auth.validator';

const router = Router();

router.post('/register',         validate(registerSchema),         authController.register);
router.post('/login',            validate(loginSchema),            authController.login);
router.post('/refresh',          validate(refreshSchema),          authController.refresh);
router.post('/logout',           validate(refreshSchema),          authController.logout);
router.post('/forgot-password',  validate(forgotPasswordSchema),   authController.forgotPassword);
router.post('/verify-otp',       validate(verifyOTPSchema),   authController.verifyOTP);
router.post('/reset-password',   validate(resetPasswordSchema),    authController.resetPassword);

router.get('/me',                authenticate,                                 authController.me);
router.put('/profile',           authenticate,                                 authController.updateProfile);
router.post('/change-password',  authenticate, validate(changePasswordSchema), authController.changePassword);
router.post('/avatar',           authenticate, upload.single('avatar'),         authController.uploadAvatar);

export default router;
