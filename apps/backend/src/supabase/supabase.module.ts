import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { SupabaseProvider } from './supabase.provider';

@Module({
  providers: [SupabaseProvider],
  exports: [SupabaseProvider],
  imports: [ConfigModule],
})
export class SupabaseModule {}
