import { Router } from 'express';
import { notificationController } from '../controllers/notification.controller';
import { authenticate } from '../middlewares/authenticate';
import { validate } from '../middlewares/validate';
import {
  registerDeviceSchema,
  unregisterDeviceSchema,
  updateTokenSchema,
} from '../validators/notification.validator';

const router = Router();

router.post('/register-device', authenticate, validate(registerDeviceSchema), notificationController.registerDevice);
router.post('/unregister-device', authenticate, validate(unregisterDeviceSchema), notificationController.unregisterDevice);
router.put('/device-token', authenticate, validate(updateTokenSchema), notificationController.updateToken);
router.post('/push-token', authenticate, notificationController.updatePushToken);
router.get('/', authenticate, notificationController.getAll);
router.get('/unread-count', authenticate, notificationController.getUnreadCount);
router.patch('/read-all', authenticate, notificationController.markAllAsRead);
router.patch('/:id/read', authenticate, notificationController.markAsRead);

export default router;
