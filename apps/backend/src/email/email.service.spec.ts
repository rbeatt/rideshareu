import { Test, TestingModule } from '@nestjs/testing';
import { Resend } from 'resend';
import { EmailProvider } from './email.provider';
import { EmailService } from './email.service';

describe('EmailService', () => {
  let emailService: EmailService;
  let resendProviderMock: Partial<EmailProvider>;
  let resendClientMock: Partial<Resend>;

  beforeEach(async () => {
    resendClientMock = {
      emails: {
        send: jest.fn(),
        resend: jest.fn(),
        create: jest.fn(),
        get: jest.fn(),
        update: jest.fn(),
        cancel: jest.fn(),
      } as any,
    };

    resendProviderMock = {
      getClient: jest.fn().mockReturnValue(resendClientMock),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        EmailService,
        { provide: EmailProvider, useValue: resendProviderMock },
      ],
    }).compile();

    emailService = module.get<EmailService>(EmailService);
  });

  it('should be defined', () => {
    expect(emailService).toBeDefined();
  });

  it('should call Resend client with correct parameters when sending a commute email', async () => {
    const htmlContent = '<h1>Commute Details</h1>';
    const recipientEmail = 'test@example.com';
    const subject = 'Test Email';

    await emailService.sendCommuteEmail(htmlContent, recipientEmail, subject);

    expect(resendProviderMock.getClient).toHaveBeenCalled();
    expect(resendClientMock.emails.send).toHaveBeenCalledWith({
      from: 'RideShareU Team <noreply@rideshareu.live>',
      to: recipientEmail,
      subject: 'Test Email',
      html: htmlContent,
    });
  });

  it('should throw an error when sending the email fails', async () => {
    resendClientMock.emails.send = jest
      .fn()
      .mockRejectedValue(new Error('Failed to send email'));

    const htmlContent = '<h1>Commute Details</h1>';
    const recipientEmail = 'test@example.com';
    const subject = 'Test Email';

    await expect(
      emailService.sendCommuteEmail(htmlContent, recipientEmail, subject),
    ).rejects.toThrowError('Failed to send email: Failed to send email');
  });

  it('should call Resend client with correct parameters when sending a commute report email', async () => {
    const htmlContent = '<h1>Commute Report</h1>';
    const recipientEmail = 'test@example.com';
    const subject = 'Test Email';

    await emailService.sendReportEmail(htmlContent, recipientEmail, subject);

    expect(resendProviderMock.getClient).toHaveBeenCalled();
    expect(resendClientMock.emails.send).toHaveBeenCalledWith({
      from: 'RideShareU Team <noreply@rideshareu.live>',
      to: 'testermonitr@gmail.com',
      replyTo: recipientEmail,
      subject: 'Test Email',
      html: htmlContent,
    });
  });

  it('should throw an error when sending the email fails', async () => {
    resendClientMock.emails.send = jest
      .fn()
      .mockRejectedValue(new Error('Failed to send email'));

    const htmlContent = '<h1>Commute Report</h1>';
    const recipientEmail = 'test@example.com';
    const subject = 'Test Email';

    await expect(
      emailService.sendReportEmail(htmlContent, recipientEmail, subject),
    ).rejects.toThrowError('Failed to send email: Failed to send email');
  });
});
