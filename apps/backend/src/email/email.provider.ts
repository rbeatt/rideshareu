import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Resend } from 'resend';

@Injectable()
export class EmailProvider {
  private readonly resendClient: Resend;

  constructor(private configService: ConfigService) {
    const apiKey = this.configService.get<string>('RESEND_API_KEY');

    if (!apiKey) {
      throw new Error('Resend API Key is not set');
    }

    this.resendClient = new Resend(apiKey);
  }

  getClient(): Resend {
    return this.resendClient;
  }
}
