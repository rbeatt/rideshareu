import { Module } from '@nestjs/common';
import { SupabaseModule } from '../supabase/supabase.module';
import { RatingController } from './rating.controller';
import { RatingService } from './rating.service';

@Module({
  imports: [SupabaseModule],
  providers: [RatingService],
  controllers: [RatingController],
})
export class RatingModule {}
