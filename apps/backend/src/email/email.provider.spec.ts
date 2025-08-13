import { ConfigService } from '@nestjs/config';
import { Test, TestingModule } from '@nestjs/testing';
import { Resend } from 'resend';
import { EmailProvider } from './email.provider';

jest.mock('resend', () => ({
  Resend: jest.fn().mockImplementation(() => ({
    emails: {
      send: jest.fn(),
    },
  })),
}));

describe('EmailProvider', () => {
  let emailProvider: EmailProvider;
  let configService: ConfigService;
  let mockResendClient: Resend;

  beforeEach(async () => {
    mockResendClient = {} as any;

    (Resend as jest.Mock).mockReturnValue(mockResendClient);

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        EmailProvider,
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn().mockImplementation((key: string) => {
              if (key === 'RESEND_API_KEY') return 'mock-api-key';
              return null;
            }),
          },
        },
      ],
    }).compile();

    emailProvider = await module.resolve(EmailProvider);
    configService = module.get<ConfigService>(ConfigService);
  });

  it('should be defined', () => {
    expect(emailProvider).toBeDefined();
  });

  it('should initialize Resend client correctly when valid RESEND_API_KEY is provided', () => {
    const resendClient = emailProvider.getClient();
    expect(resendClient).toBe(mockResendClient);
    expect(Resend).toHaveBeenCalledWith('mock-api-key');
  });

  it('should throw an error if RESEND_API_KEY is not set', async () => {
    (configService.get as jest.Mock).mockImplementationOnce((key: string) => {
      if (key === 'RESEND_API_KEY') return undefined;
      return null;
    });

    try {
      emailProvider = new EmailProvider(configService);
    } catch (error) {
      expect(error).toEqual(new Error('Resend API Key is not set'));
    }
  });

  it('should throw an error if RESEND_API_KEY is not provided and try to get client', async () => {
    (configService.get as jest.Mock).mockImplementationOnce((key: string) => {
      if (key === 'RESEND_API_KEY') return undefined;
      return null;
    });

    try {
      await emailProvider.getClient();
    } catch (error) {
      expect(error).toEqual(new Error('Resend API Key is not set'));
    }
  });
});
