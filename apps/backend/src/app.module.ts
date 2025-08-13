import {
  MiddlewareConsumer,
  Module,
  NestModule,
  RequestMethod,
} from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AuthModule } from './auth/auth.module';
import { ChatModule } from './chat/chat.module';
import { CommuteModule } from './commute/commute.module';
import { EmailModule } from './email/email.module';
import { EventModule } from './event/event.module';
import { FavouriteCommuteModule } from './favourite-commute/favourite-commute.module';
import { HealthModule } from './health/health.module';
import { JoinRequestModule } from './join-request/join-request.module';
import { LocationModule } from './location/location.module';
import { NotificationModule } from './notification/notification.module';
import { PaymentModule } from './payment/payment.module';
import { ProfileModule } from './profile/profile.module';
import { RatingModule } from './rating/rating.module';
import { SessionMiddleware } from './session/session.middleware';
import { StripeCustomerModule } from './stripe-customer/stripe-customer.module';
import { StripeWebhookModule } from './stripe-webhook/stripe-webhook.module';
import { StripeModule } from './stripe/stripe.module';
import { SupabaseModule } from './supabase/supabase.module';
import { UniversityModule } from './university/university.module';
import { VehicleModule } from './vehicle/vehicle.module';

@Module({
  imports: [
    AuthModule,
    ChatModule,
    CommuteModule,
    EmailModule,
    EventModule,
    FavouriteCommuteModule,
    JoinRequestModule,
    LocationModule,
    NotificationModule,
    PaymentModule,
    ProfileModule,
    RatingModule,
    StripeCustomerModule,
    StripeModule,
    StripeWebhookModule,
    SupabaseModule,
    UniversityModule,
    VehicleModule,
    HealthModule,
    ConfigModule.forRoot({
      ignoreEnvFile: process.env.USE_DOCKER === 'true',
      envFilePath: '../../.env',
      isGlobal: true,
    }),
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(SessionMiddleware)
      .exclude({ path: '/auth', method: RequestMethod.ALL })
      .forRoutes('*');
  }
}
