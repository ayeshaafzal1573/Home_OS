import { Router } from 'express';
import { authController } from '../controllers/auth.controller';
import { validate } from '../middlewares/validate';
import { authenticate } from '../middlewares/authenticate';
import { createAvatarUpload } from '../config/cloudinary';
import {
  registerSchema, loginSchema, refreshSchema,
  forgotPasswordSchema, verifyOTPSchema, resetPasswordSchema, changePasswordSchema,
} from '../validators/auth.validator';

const router = Router();
const avatarUpload = createAvatarUpload();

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
router.post('/avatar',           authenticate, avatarUpload.single('avatar'),  authController.uploadAvatar);

export default router;
