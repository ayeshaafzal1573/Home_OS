import { z } from 'zod';

export const registerDeviceSchema = z.object({
  body: z.object({
    token: z.string().min(1, 'FCM token is required'),
    platform: z.enum(['android', 'ios'], {
      errorMap: () => ({ message: 'Platform must be android or ios' }),
    }),
  }),
});

export const unregisterDeviceSchema = z.object({
  body: z.object({
    token: z.string().min(1, 'FCM token is required'),
  }),
});

export const updateTokenSchema = z.object({
  body: z.object({
    oldToken: z.string().min(1, 'Old token is required'),
    newToken: z.string().min(1, 'New token is required'),
    platform: z.enum(['android', 'ios'], {
      errorMap: () => ({ message: 'Platform must be android or ios' }),
    }),
  }),
});
