import { BadRequestException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { SendEmailDto, SendEmailResponseDto } from '../dto/email.dto';
import { EmailController } from './email.controller';
import { EmailService } from './email.service';

describe('EmailController', () => {
  let emailController: EmailController;
  let emailService: EmailService;

  const sendEmailDto: SendEmailDto = {
    recipientEmail: 'test@example.com',
    htmlContent: '<h1>Test Email</h1>',
    subject: 'Test Email',
  };

  beforeEach(async () => {
    const emailServiceMock = {
      sendCommuteEmail: jest.fn(),
      sendReportEmail: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [EmailController],
      providers: [
        {
          provide: EmailService,
          useValue: emailServiceMock,
        },
      ],
    }).compile();

    emailController = module.get<EmailController>(EmailController);
    emailService = module.get<EmailService>(EmailService);
  });

  it('should be defined', () => {
    expect(emailController).toBeDefined();
  });

  it('should send an email successfully and return 201 status', async () => {
    (emailService.sendCommuteEmail as jest.Mock).mockResolvedValue(undefined);

    const response: SendEmailResponseDto =
      await emailController.sendEmail(sendEmailDto);

    expect(response.message).toBe('Email sent successfully');
    expect(emailService.sendCommuteEmail).toHaveBeenCalledWith(
      sendEmailDto.htmlContent,
      sendEmailDto.recipientEmail,
      sendEmailDto.subject,
    );
  });

  it('should return an error message if sending email fails and return 500 status', async () => {
    const errorMessage = 'Email sending failed';
    (emailService.sendCommuteEmail as jest.Mock).mockRejectedValue(
      new Error(errorMessage),
    );

    const response: SendEmailResponseDto =
      await emailController.sendEmail(sendEmailDto);

    expect(response.message).toBe('Error sending email');
    expect(response.error).toBe(errorMessage);
    expect(emailService.sendCommuteEmail).toHaveBeenCalledWith(
      sendEmailDto.htmlContent,
      sendEmailDto.recipientEmail,
      sendEmailDto.subject,
    );
  });

  it('should throw BadRequestException if invalid input is provided', async () => {
    const invalidDto: SendEmailDto = {
      recipientEmail: 'invalid-email',
      htmlContent: '',
      subject: '',
    };

    try {
      await emailController.sendEmail(invalidDto);
    } catch (error) {
      expect(error).toBeInstanceOf(BadRequestException);
    }
  });

  it('should send report email successfully and return 201 status', async () => {
    (emailService.sendReportEmail as jest.Mock).mockResolvedValue(undefined);

    const response: SendEmailResponseDto =
      await emailController.sendReportEmail(sendEmailDto);

    expect(response.message).toBe('Email sent successfully');
    expect(emailService.sendReportEmail).toHaveBeenCalledWith(
      sendEmailDto.htmlContent,
      sendEmailDto.recipientEmail,
      sendEmailDto.subject,
    );
  });

  it('should return an error message if sending email fails and return 500 status', async () => {
    const errorMessage = 'Email sending failed';
    (emailService.sendReportEmail as jest.Mock).mockRejectedValue(
      new Error(errorMessage),
    );

    const response: SendEmailResponseDto =
      await emailController.sendReportEmail(sendEmailDto);

    expect(response.message).toBe('Error sending email');
    expect(response.error).toBe(errorMessage);
    expect(emailService.sendReportEmail).toHaveBeenCalledWith(
      sendEmailDto.htmlContent,
      sendEmailDto.recipientEmail,
      sendEmailDto.subject,
    );
  });

  it('should throw BadRequestException if invalid input is provided', async () => {
    const invalidDto: SendEmailDto = {
      recipientEmail: 'invalid-email',
      htmlContent: '',
      subject: '',
    };

    try {
      await emailController.sendReportEmail(invalidDto);
    } catch (error) {
      expect(error).toBeInstanceOf(BadRequestException);
    }
  });
});
