import { Router } from 'express';
import { householdController } from '../controllers/household.controller';
import { authenticate } from '../middlewares/authenticate';
import { validate } from '../middlewares/validate';
import {
  createHouseholdSchema, updateHouseholdSchema,
  inviteMemberSchema, removeMemberSchema,
} from '../validators/household.validator';
import { z } from 'zod';

const router = Router();

router.use(authenticate);

router.get('/',                    householdController.get);
router.post('/',    validate(createHouseholdSchema), householdController.create);
router.patch('/',   validate(updateHouseholdSchema), householdController.update);
router.post('/invite', validate(inviteMemberSchema), householdController.invite);
router.post('/accept-invitation', validate(z.object({ body: z.object({ token: z.string().min(1) }) })), householdController.acceptInvitation);
router.delete('/member/:memberId', validate(removeMemberSchema), householdController.removeMember);

export default router;
