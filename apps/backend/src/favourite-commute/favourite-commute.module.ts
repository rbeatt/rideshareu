import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { SupabaseModule } from '../supabase/supabase.module';
import { FavouriteCommuteController } from './favourite-commute.controller';
import { FavouriteCommuteService } from './favourite-commute.service';

@Module({
  imports: [SupabaseModule, AuthModule],
  providers: [FavouriteCommuteService],
  controllers: [FavouriteCommuteController],
})
export class FavouriteCommuteModule {}
