import { env } from '../config/env';
import { logger } from '../utils/logger';
import type { Messaging, MulticastMessage } from 'firebase-admin/messaging';

let messaging: Messaging | null = null;

function getMessaging(): Messaging | null {
  if (messaging) return messaging;

  if (!env.FIREBASE_PROJECT_ID || !env.FIREBASE_CLIENT_EMAIL || !env.FIREBASE_PRIVATE_KEY) {
    logger.warn('Firebase credentials not configured. Push notifications disabled.');
    return null;
  }

  try {
    const admin = require('firebase-admin');

    if (!admin.apps.length) {
      admin.initializeApp({
        credential: admin.credential.cert({
          projectId: env.FIREBASE_PROJECT_ID,
          clientEmail: env.FIREBASE_CLIENT_EMAIL,
          privateKey: env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n'),
        }),
      });
      logger.info('Firebase Admin SDK initialized');
    }

    messaging = admin.messaging();
    return messaging;
  } catch (error) {
    logger.error('Failed to initialize Firebase Admin SDK:', error);
    return null;
  }
}

interface SendPayload {
  title: string;
  body: string;
  data?: Record<string, string>;
}

interface SendResult {
  successCount: number;
  failureCount: number;
  failedTokens: string[];
}

export const firebaseService = {
  sendToToken: async (token: string, payload: SendPayload): Promise<boolean> => {
    const msg = getMessaging();
    if (!msg) return false;

    try {
      await msg.send({
        token,
        notification: { title: payload.title, body: payload.body },
        data: payload.data,
      });
      return true;
    } catch (error: any) {
      logger.error(`FCM send failed for token: ${error.message}`);
      return false;
    }
  },

  sendMulticast: async (tokens: string[], payload: SendPayload): Promise<SendResult> => {
    const msg = getMessaging();
    if (!msg) return { successCount: 0, failureCount: tokens.length, failedTokens: tokens };

    if (tokens.length === 0) {
      return { successCount: 0, failureCount: 0, failedTokens: [] };
    }

    const multicastMessage: MulticastMessage = {
      tokens,
      notification: { title: payload.title, body: payload.body },
      data: payload.data,
    };

    try {
      const response = await msg.sendEachForMulticast(multicastMessage);

      const failedTokens: string[] = [];
      response.responses.forEach((resp, idx) => {
        if (!resp.success) {
          failedTokens.push(tokens[idx]);
          const error = resp.error;
          if (error && 'code' in error) {
            const code = (error as any).code;
            if (
              code === 'messaging/registration-token-not-registered' ||
              code === 'messaging/invalid-registration-token'
            ) {
              logger.warn(`Invalid FCM token detected: ${tokens[idx].substring(0, 20)}...`);
            }
          }
        }
      });

      if (failedTokens.length > 0) {
        logger.warn(`FCM: ${failedTokens.length} token(s) failed out of ${tokens.length}`);
      }

      return {
        successCount: response.successCount,
        failureCount: response.failureCount,
        failedTokens,
      };
    } catch (error) {
      logger.error('FCM multicast failed:', error);
      return { successCount: 0, failureCount: tokens.length, failedTokens: tokens };
    }
  },

  isConfigured: (): boolean => {
    return getMessaging() !== null;
  },
};
