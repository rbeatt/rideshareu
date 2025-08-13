import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { NotificationModule } from '../notification/notification.module';
import { EventGateway } from './event.gateway';

@Module({
  imports: [ConfigModule, NotificationModule],
  providers: [EventGateway],
  exports: [EventGateway],
})
export class EventModule {}
