import { ConfigModule, ConfigService } from '@nestjs/config';
import { Test, TestingModule } from '@nestjs/testing';
import { Resend } from 'resend';
import { EmailModule } from './email.module';
import { EmailProvider } from './email.provider';
import { EmailService } from './email.service';

jest.mock('resend', () => ({
  Resend: jest.fn().mockImplementation(() => ({
    emails: {
      send: jest.fn(),
    },
  })),
}));

describe('EmailModule', () => {
  let module: TestingModule;
  let emailProvider: EmailProvider;
  let emailService: EmailService;
  let configService: ConfigService;

  beforeEach(async () => {
    const realConfigService = new ConfigService();
    module = await Test.createTestingModule({
      imports: [EmailModule, ConfigModule.forRoot()],
    })
      .overrideProvider(ConfigService)
      .useValue({
        get: (key: string) => {
          if (key === 'RESEND_API_KEY') return 'mock-resend-api-key';
          return realConfigService.get(key);
        },
      })
      .compile();

    emailProvider = module.get<EmailProvider>(EmailProvider);
    emailService = module.get<EmailService>(EmailService);
    configService = module.get<ConfigService>(ConfigService);
  });

  it('should be defined', () => {
    expect(module).toBeDefined();
  });

  it('should provide EmailProvider', () => {
    expect(emailProvider).toBeDefined();
  });

  it('should provide EmailService', () => {
    expect(emailService).toBeDefined();
  });

  it('should initialize EmailProvider correctly with valid API key', () => {
    const resendClient = emailProvider.getClient();
    expect(resendClient).toBeDefined();
    expect(Resend).toHaveBeenCalledWith('mock-resend-api-key');
  });

  it('should return mock API key from ConfigService', () => {
    expect(configService.get('RESEND_API_KEY')).toBe('mock-resend-api-key');
  });

  it('should throw an error if RESEND_API_KEY is not set', async () => {
    jest.spyOn(configService, 'get').mockImplementationOnce((key: string) => {
      if (key === 'RESEND_API_KEY') return undefined;
      return null;
    });

    try {
      emailProvider = new EmailProvider(configService);
    } catch (error) {
      expect(error).toEqual(new Error('Resend API Key is not set'));
    }
  });
});
