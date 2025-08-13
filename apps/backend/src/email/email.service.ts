import { Injectable } from '@nestjs/common';
import { Resend } from 'resend';
import { EmailProvider } from './email.provider';

@Injectable()
export class EmailService {
  private resend: Resend;

  constructor(private resendProvider: EmailProvider) {
    this.resend = this.resendProvider.getClient();
  }

  async sendCommuteEmail(
    htmlContent: string,
    recipientEmail: string,
    subject: string,
  ): Promise<any> {
    try {
      return await this.resend.emails.send({
        from: 'RideShareU Team <noreply@rideshareu.live>',
        to: recipientEmail,
        subject: subject,
        html: htmlContent,
      });
    } catch (error) {
      throw new Error(`Failed to send email: ${error.message}`);
    }
  }

  async sendReportEmail(
    htmlContent: string,
    recipientEmail: string,
    subject: string,
  ): Promise<any> {
    try {
      const response = await this.resend.emails.send({
        from: 'RideShareU Team <noreply@rideshareu.live>',
        to: 'testermonitr@gmail.com',
        replyTo: recipientEmail,
        subject: subject,
        html: htmlContent,
      });
      return response;
    } catch (error) {
      console.log('Email sending failed:', error);
      throw new Error(`Failed to send email: ${error.message}`);
    }
  }
}
