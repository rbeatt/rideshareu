import { IsNotEmpty, IsString } from 'class-validator';

export class SendEmailDto {
  @IsString({ message: 'htmlContent must be a string' })
  @IsNotEmpty({ message: 'htmlContent cannot be empty' })
  htmlContent: string;

  @IsString({ message: 'recipientEmail must be a string' })
  @IsNotEmpty({ message: 'recipientEmail cannot be empty' })
  recipientEmail: string;

  @IsString({ message: 'subject must be a string' })
  @IsNotEmpty({ message: 'subject cannot be empty' })
  subject: string;
}

export class SendEmailResponseDto {
  message: string;
  error?: string;
}
