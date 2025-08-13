import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { SupabaseModule } from '../supabase/supabase.module';
import { ProfileController } from './profile.controller';
import { ProfileFollowingController } from './profile.following.controller';
import { ProfileService } from './profile.service';

@Module({
  imports: [SupabaseModule, AuthModule],
  providers: [ProfileService],
  controllers: [ProfileController, ProfileFollowingController],
  exports: [ProfileService],
})
export class ProfileModule {}
