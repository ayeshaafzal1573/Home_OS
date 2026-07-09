import { Router } from 'express';
import { notificationController } from '../controllers/notification.controller';
import { authenticate } from '../middlewares/authenticate';

const router = Router();

router.post('/push-token', authenticate, notificationController.updatePushToken);

export default router;