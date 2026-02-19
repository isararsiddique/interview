import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';

export interface EmailOptions {
  to: string;
  subject: string;
  text?: string;
  html?: string;
}

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);
  private transporter: nodemailer.Transporter;

  constructor(private configService: ConfigService) {
    this.createTransporter();
  }

  private createTransporter() {
    // For development, we'll use a test account
    // In production, you should use a real SMTP service like SendGrid, Mailgun, etc.
    const emailConfig = {
      host: this.configService.get<string>('EMAIL_HOST', 'smtp.ethereal.email'),
      port: this.configService.get<number>('EMAIL_PORT', 587),
      secure: false, // true for 465, false for other ports
      auth: {
        user: this.configService.get<string>('EMAIL_USER'),
        pass: this.configService.get<string>('EMAIL_PASS'),
      },
    };

    // If no email credentials are provided, create a test account
    if (!emailConfig.auth.user || !emailConfig.auth.pass) {
      this.logger.warn('No email credentials provided. Using Ethereal Email for testing.');
      // For now, we'll create a mock transporter that just logs
      this.transporter = nodemailer.createTransport({
        host: 'smtp.ethereal.email',
        port: 587,
        auth: {
          user: 'test@ethereal.email',
          pass: 'test123456',
        },
      });
    } else {
      this.transporter = nodemailer.createTransport(emailConfig);
    }
  }

  async sendEmail(options: EmailOptions): Promise<boolean> {
    try {
      const mailOptions = {
        from: this.configService.get<string>('EMAIL_FROM', '"Meeting Copilot" <noreply@meeting-copilot.com>'),
        to: options.to,
        subject: options.subject,
        text: options.text,
        html: options.html,
      };

      const info = await this.transporter.sendMail(mailOptions);
      
      this.logger.log(`Email sent successfully to ${options.to}`);
      this.logger.debug(`Message ID: ${info.messageId}`);
      
      // Log preview URL for testing (Ethereal Email)
      if (nodemailer.getTestMessageUrl(info)) {
        this.logger.log(`Preview URL: ${nodemailer.getTestMessageUrl(info)}`);
      }

      return true;
    } catch (error) {
      this.logger.error(`Failed to send email to ${options.to}:`, error);
      return false;
    }
  }

  async sendVerificationEmail(email: string, token: string, firstName?: string): Promise<boolean> {
    const verificationUrl = `${this.configService.get<string>('app.frontend', 'http://localhost:3000')}/auth/verify-email?token=${token}`;
    
    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Verify Your Email - Meeting Copilot</title>
          <style>
            body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; margin: 0; padding: 0; background-color: #f8fafc; }
            .container { max-width: 600px; margin: 0 auto; background-color: white; }
            .header { background-color: #1f2937; padding: 40px 40px 30px; text-align: center; }
            .logo { color: white; font-size: 24px; font-weight: bold; }
            .content { padding: 40px; }
            .button { display: inline-block; padding: 12px 30px; background-color: #3b82f6; color: white; text-decoration: none; border-radius: 6px; font-weight: 500; }
            .footer { padding: 20px 40px; background-color: #f9fafb; color: #6b7280; font-size: 14px; text-align: center; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <div class="logo">Meeting Copilot</div>
            </div>
            <div class="content">
              <h2>Welcome to Meeting Copilot${firstName ? `, ${firstName}` : ''}!</h2>
              <p>Thank you for creating your account. To get started, please verify your email address by clicking the button below:</p>
              <p style="text-align: center; margin: 30px 0;">
                <a href="${verificationUrl}" class="button">Verify Email Address</a>
              </p>
              <p>If the button doesn't work, you can copy and paste this link into your browser:</p>
              <p style="word-break: break-all; background-color: #f3f4f6; padding: 10px; border-radius: 4px; font-family: monospace; font-size: 14px;">
                ${verificationUrl}
              </p>
              <p><strong>This link will expire in 24 hours.</strong></p>
              <p>If you didn't create this account, you can safely ignore this email.</p>
            </div>
            <div class="footer">
              © 2025 Meeting Copilot. All rights reserved.
            </div>
          </div>
        </body>
      </html>
    `;

    const text = `
Welcome to Meeting Copilot${firstName ? `, ${firstName}` : ''}!

Thank you for creating your account. To get started, please verify your email address by visiting this link:

${verificationUrl}

This link will expire in 24 hours.

If you didn't create this account, you can safely ignore this email.

© 2025 Meeting Copilot. All rights reserved.
    `;

    return this.sendEmail({
      to: email,
      subject: 'Verify Your Email Address - Meeting Copilot',
      text,
      html,
    });
  }

  async sendPasswordResetEmail(email: string, token: string, firstName?: string): Promise<boolean> {
    const resetUrl = `${this.configService.get<string>('app.frontend', 'http://localhost:3000')}/auth/reset-password?token=${token}`;
    
    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Reset Your Password - Meeting Copilot</title>
          <style>
            body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; margin: 0; padding: 0; background-color: #f8fafc; }
            .container { max-width: 600px; margin: 0 auto; background-color: white; }
            .header { background-color: #1f2937; padding: 40px 40px 30px; text-align: center; }
            .logo { color: white; font-size: 24px; font-weight: bold; }
            .content { padding: 40px; }
            .button { display: inline-block; padding: 12px 30px; background-color: #dc2626; color: white; text-decoration: none; border-radius: 6px; font-weight: 500; }
            .footer { padding: 20px 40px; background-color: #f9fafb; color: #6b7280; font-size: 14px; text-align: center; }
            .warning { background-color: #fef3c7; border: 1px solid #f59e0b; padding: 15px; border-radius: 6px; margin: 20px 0; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <div class="logo">Meeting Copilot</div>
            </div>
            <div class="content">
              <h2>Reset Your Password${firstName ? `, ${firstName}` : ''}</h2>
              <p>We received a request to reset your password for your Meeting Copilot account. If you made this request, click the button below to reset your password:</p>
              <p style="text-align: center; margin: 30px 0;">
                <a href="${resetUrl}" class="button">Reset Password</a>
              </p>
              <p>If the button doesn't work, you can copy and paste this link into your browser:</p>
              <p style="word-break: break-all; background-color: #f3f4f6; padding: 10px; border-radius: 4px; font-family: monospace; font-size: 14px;">
                ${resetUrl}
              </p>
              <div class="warning">
                <strong>⚠️ Security Notice:</strong> This link will expire in 1 hour for your security.
              </div>
              <p><strong>If you didn't request this password reset, please ignore this email.</strong> Your password will remain unchanged.</p>
            </div>
            <div class="footer">
              © 2025 Meeting Copilot. All rights reserved.
            </div>
          </div>
        </body>
      </html>
    `;

    const text = `
Reset Your Password${firstName ? `, ${firstName}` : ''}

We received a request to reset your password for your Meeting Copilot account. If you made this request, visit this link to reset your password:

${resetUrl}

⚠️ Security Notice: This link will expire in 1 hour for your security.

If you didn't request this password reset, please ignore this email. Your password will remain unchanged.

© 2025 Meeting Copilot. All rights reserved.
    `;

    return this.sendEmail({
      to: email,
      subject: 'Reset Your Password - Meeting Copilot',
      text,
      html,
    });
  }

  async sendWelcomeEmail(email: string, firstName?: string): Promise<boolean> {
    const dashboardUrl = `${this.configService.get<string>('app.frontend', 'http://localhost:3000')}/dashboard`;
    
    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Welcome to Meeting Copilot!</title>
          <style>
            body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; margin: 0; padding: 0; background-color: #f8fafc; }
            .container { max-width: 600px; margin: 0 auto; background-color: white; }
            .header { background-color: #1f2937; padding: 40px 40px 30px; text-align: center; }
            .logo { color: white; font-size: 24px; font-weight: bold; }
            .content { padding: 40px; }
            .button { display: inline-block; padding: 12px 30px; background-color: #10b981; color: white; text-decoration: none; border-radius: 6px; font-weight: 500; }
            .footer { padding: 20px 40px; background-color: #f9fafb; color: #6b7280; font-size: 14px; text-align: center; }
            .feature { margin: 20px 0; padding: 15px; background-color: #f8fafc; border-radius: 6px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <div class="logo">Meeting Copilot</div>
            </div>
            <div class="content">
              <h2>🎉 Welcome to Meeting Copilot${firstName ? `, ${firstName}` : ''}!</h2>
              <p>Your email has been verified successfully. You're now ready to experience the power of AI-assisted conversations.</p>
              
              <div class="feature">
                <h4>🎯 Personalized AI Assistant</h4>
                <p>Customize your AI assistant with different presets for meetings, sales, education, and more.</p>
              </div>
              
              <div class="feature">
                <h4>📊 Activity Tracking</h4>
                <p>Keep track of all your conversations and get insights into your interactions.</p>
              </div>
              
              <div class="feature">
                <h4>🔒 Secure & Private</h4>
                <p>Your conversations are encrypted and secure. You control your data.</p>
              </div>
              
              <p style="text-align: center; margin: 30px 0;">
                <a href="${dashboardUrl}" class="button">Go to Dashboard</a>
              </p>
              
              <p>If you have any questions, feel free to reach out to our support team.</p>
            </div>
            <div class="footer">
              © 2025 Meeting Copilot. All rights reserved.
            </div>
          </div>
        </body>
      </html>
    `;

    const text = `
🎉 Welcome to Meeting Copilot${firstName ? `, ${firstName}` : ''}!

Your email has been verified successfully. You're now ready to experience the power of AI-assisted conversations.

🎯 Personalized AI Assistant
Customize your AI assistant with different presets for meetings, sales, education, and more.

📊 Activity Tracking
Keep track of all your conversations and get insights into your interactions.

🔒 Secure & Private
Your conversations are encrypted and secure. You control your data.

Get started: ${dashboardUrl}

If you have any questions, feel free to reach out to our support team.

© 2025 Meeting Copilot. All rights reserved.
    `;

    return this.sendEmail({
      to: email,
      subject: '🎉 Welcome to Meeting Copilot - You\'re All Set!',
      text,
      html,
    });
  }
} 