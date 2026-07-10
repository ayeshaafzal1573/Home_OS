import nodemailer from 'nodemailer';
import { env } from '../config/env';
import { logger } from '../utils/logger';

const transporter = nodemailer.createTransport({
  host: env.SMTP_HOST || 'smtp.gmail.com',
  port: Number(env.SMTP_PORT) || 587,
  secure: false,
  auth: {
    user: env.SMTP_USER,
    pass: env.SMTP_PASS,
  },
});

export const emailService = {
  async sendOTP(email: string, otp: string): Promise<void> {
    const mailOptions = {
      from: env.EMAIL_FROM || 'HomeOS <noreply@homeos.app>',
      to: email,
      subject: 'Your HomeOS OTP Code',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <style>
            body { font-family: -apple-system, sans-serif; background: #f7f6f4; margin: 0; padding: 0; }
            .container { max-width: 480px; margin: 40px auto; padding: 32px; background: #ffffff; border-radius: 16px; text-align: center; }
            .logo { font-size: 28px; font-weight: 800; color: #6C63FF; margin-bottom: 8px; }
            h1 { font-size: 22px; color: #12131a; margin: 0 0 8px; }
            p { font-size: 15px; color: #6b6f8a; line-height: 1.5; margin: 0 0 24px; }
            .otp { font-size: 42px; font-weight: 800; color: #6C63FF; letter-spacing: 8px; margin: 24px 0; }
            .footer { font-size: 12px; color: #6b6f8a; margin-top: 32px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="logo">HomeOS</div>
            <h1>Password Reset OTP</h1>
            <p>Use the following OTP to reset your password. It expires in 10 minutes.</p>
            <div class="otp">${otp}</div>
            <div class="footer">If you didn't request this, you can safely ignore this email.</div>
          </div>
        </body>
        </html>
      `,
    };

    try {
      await transporter.sendMail(mailOptions);
      logger.info(`OTP email sent to ${email}`);
    } catch (error) {
      logger.error('Failed to send OTP email', error);
    }
  },

  async sendInvitation(email: string, householdName: string, token: string): Promise<void> {
    const inviteUrl = `${env.CLIENT_URL}/accept-invite?token=${token}`;
    const mailOptions = {
      from: env.EMAIL_FROM || 'HomeOS <noreply@homeos.app>',
      to: email,
      subject: `You're invited to join ${householdName} on HomeOS`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <style>
            body { font-family: -apple-system, sans-serif; background: #f7f6f4; margin: 0; padding: 0; }
            .container { max-width: 480px; margin: 40px auto; padding: 32px; background: #ffffff; border-radius: 16px; text-align: center; }
            .logo { font-size: 28px; font-weight: 800; color: #6C63FF; margin-bottom: 8px; }
            h1 { font-size: 22px; color: #12131a; margin: 0 0 8px; }
            p { font-size: 15px; color: #6b6f8a; line-height: 1.5; margin: 0 0 24px; }
            .btn { display: inline-block; padding: 14px 32px; background: #6C63FF; color: #ffffff; text-decoration: none; border-radius: 12px; font-size: 15px; font-weight: 600; }
            .footer { font-size: 12px; color: #6b6f8a; margin-top: 32px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="logo">HomeOS</div>
            <h1>You're Invited!</h1>
            <p>You've been invited to join <strong>${householdName}</strong> on HomeOS. Click below to accept the invitation and start managing your household together.</p>
            <div style="text-align: center;">
              <a href="${inviteUrl}" class="btn">Accept Invitation</a>
            </div>
            <p style="margin-top: 24px;">Or copy this link:<br/><span style="font-size: 13px; word-break: break-all;">${inviteUrl}</span></p>
            <div class="footer">This invitation expires in 7 days. If you didn't expect this, you can safely ignore this email.</div>
          </div>
        </body>
        </html>
      `,
    };
    try {
      await transporter.sendMail(mailOptions);
      logger.info(`Invitation email sent to ${email}`);
    } catch (error) {
      logger.error('Failed to send invitation email', error);
    }
  },

  async sendPasswordReset(email: string, resetToken: string): Promise<void> {
    const resetUrl = `${env.CLIENT_URL}/reset-password?token=${resetToken}`;
    const mailOptions = {
      from: env.EMAIL_FROM || 'HomeOS <noreply@homeos.app>',
      to: email,
      subject: 'Reset your HomeOS password',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <style>
            body { font-family: -apple-system, sans-serif; background: #f7f6f4; margin: 0; padding: 0; }
            .container { max-width: 480px; margin: 40px auto; padding: 32px; background: #ffffff; border-radius: 16px; }
            .logo { font-size: 28px; font-weight: 800; color: #6C63FF; text-align: center; margin-bottom: 8px; }
            h1 { font-size: 22px; color: #12131a; text-align: center; margin: 0 0 8px; }
            p { font-size: 15px; color: #6b6f8a; line-height: 1.5; text-align: center; margin: 0 0 24px; }
            .btn { display: inline-block; padding: 14px 32px; background: #6C63FF; color: #ffffff; text-decoration: none; border-radius: 12px; font-size: 15px; font-weight: 600; }
            .footer { font-size: 12px; color: #6b6f8a; text-align: center; margin-top: 32px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="logo">HomeOS</div>
            <h1>Reset your password</h1>
            <p>Click the button below to reset your password. This link expires in 1 hour.</p>
            <div style="text-align: center;">
              <a href="${resetUrl}" class="btn">Reset Password</a>
            </div>
            <p style="margin-top: 24px;">Or copy this link:<br/><span style="font-size: 13px; word-break: break-all;">${resetUrl}</span></p>
            <div class="footer">If you didn't request this, you can safely ignore this email.</div>
          </div>
        </body>
        </html>
      `,
    };
    try {
      await transporter.sendMail(mailOptions);
      logger.info(`Password reset email sent to ${email}`);
    } catch (error) {
      logger.error('Failed to send password reset email', error);
    }
  },
};
