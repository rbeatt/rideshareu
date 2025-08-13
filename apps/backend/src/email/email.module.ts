import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AuthModule } from '../auth/auth.module';
import { EmailController } from './email.controller';
import { EmailProvider } from './email.provider';
import { EmailService } from './email.service';

@Module({
  imports: [AuthModule, ConfigModule],
  providers: [EmailService, EmailProvider],
  exports: [EmailService, EmailProvider],
  controllers: [EmailController],
})
export class EmailModule {}
