import { validate } from 'class-validator';
import { SendEmailDto } from './email.dto';

describe('SendEmailDto', () => {
  let sendEmailDto: SendEmailDto;

  beforeEach(() => {
    sendEmailDto = new SendEmailDto();
  });

  it('should validate correct SendEmailDto', async () => {
    sendEmailDto.htmlContent = '<h1>Test Email</h1>';
    sendEmailDto.recipientEmail = 'test@example.com';
    sendEmailDto.subject = 'Test Email';

    const errors = await validate(sendEmailDto);

    expect(errors.length).toBe(0);
  });

  it('should fail validation for empty htmlContent', async () => {
    sendEmailDto.htmlContent = '';
    sendEmailDto.recipientEmail = 'test@example.com';
    sendEmailDto.subject = 'Test Email';

    const errors = await validate(sendEmailDto);

    expect(errors.length).toBeGreaterThan(0);
    expect(errors[0].constraints).toHaveProperty('isNotEmpty');
    expect(errors[0].constraints.isNotEmpty).toBe(
      'htmlContent cannot be empty',
    );
  });

  it('should fail validation for empty recipientEmail', async () => {
    sendEmailDto.htmlContent = '<h1>Test Email</h1>';
    sendEmailDto.recipientEmail = '';
    sendEmailDto.subject = 'Test Email';

    const errors = await validate(sendEmailDto);

    expect(errors.length).toBeGreaterThan(0);
    expect(errors[0].constraints).toHaveProperty('isNotEmpty');
    expect(errors[0].constraints.isNotEmpty).toBe(
      'recipientEmail cannot be empty',
    );
  });

  it('should fail validation for non-string htmlContent', async () => {
    sendEmailDto.htmlContent = 123 as any;
    sendEmailDto.recipientEmail = 'test@example.com';
    sendEmailDto.subject = 'Test Email';

    const errors = await validate(sendEmailDto);

    expect(errors.length).toBeGreaterThan(0);
    expect(errors[0].constraints).toHaveProperty('isString');
    expect(errors[0].constraints.isString).toBe('htmlContent must be a string');
  });

  it('should fail validation for non-string recipientEmail', async () => {
    sendEmailDto.htmlContent = '<h1>Test Email</h1>';
    sendEmailDto.recipientEmail = 123 as any;
    sendEmailDto.subject = 'Test Email';

    const errors = await validate(sendEmailDto);

    expect(errors.length).toBeGreaterThan(0);
    expect(errors[0].constraints).toHaveProperty('isString');
    expect(errors[0].constraints.isString).toBe(
      'recipientEmail must be a string',
    );
  });

  it('should pass validation when all properties are valid', async () => {
    sendEmailDto.htmlContent = '<h1>Valid Content</h1>';
    sendEmailDto.recipientEmail = 'valid@example.com';
    sendEmailDto.subject = 'Test Email';

    const errors = await validate(sendEmailDto);

    expect(errors.length).toBe(0);
  });
});
