import { Body, Controller, Post } from '@nestjs/common';
import { ApiOperation, ApiResponse } from '@nestjs/swagger';
import { SendEmailDto, SendEmailResponseDto } from '../dto/email.dto';
import { EmailService } from './email.service';

@Controller('email')
export class EmailController {
  constructor(private readonly emailService: EmailService) {}

  @Post('send')
  @ApiOperation({ summary: 'Send an email for a commute' })
  @ApiResponse({
    status: 201,
    description: 'Email sent successfully',
    type: SendEmailResponseDto,
  })
  @ApiResponse({
    status: 500,
    description: 'Error sending email',
    type: SendEmailResponseDto,
  })
  async sendEmail(@Body() body: SendEmailDto): Promise<SendEmailResponseDto> {
    try {
      await this.emailService.sendCommuteEmail(
        body.htmlContent,
        body.recipientEmail,
        body.subject,
      );
      return {
        message: 'Email sent successfully',
      };
    } catch (error) {
      return {
        message: 'Error sending email',
        error: error.message,
      };
    }
  }

  @Post('report')
  @ApiOperation({ summary: 'Send a report email for a commute' })
  @ApiResponse({
    status: 201,
    description: 'Email sent successfully',
    type: SendEmailResponseDto,
  })
  @ApiResponse({
    status: 500,
    description: 'Error sending email',
    type: SendEmailResponseDto,
  })
  async sendReportEmail(
    @Body() body: SendEmailDto,
  ): Promise<SendEmailResponseDto> {
    try {
      await this.emailService.sendReportEmail(
        body.htmlContent,
        body.recipientEmail,
        body.subject,
      );
      return {
        message: 'Email sent successfully',
      };
    } catch (error) {
      return {
        message: 'Error sending email',
        error: error.message,
      };
    }
  }
}
