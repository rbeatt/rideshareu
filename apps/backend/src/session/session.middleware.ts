import { Injectable, NestMiddleware } from '@nestjs/common';
import { SupabaseClient } from '@supabase/supabase-js';
import { SupabaseProvider } from '../supabase/supabase.provider';

@Injectable()
export class SessionMiddleware implements NestMiddleware {
  private supabase: SupabaseClient;
  constructor(private supabaseProvider: SupabaseProvider) {
    this.supabase = this.supabaseProvider.getClient();
  }

  async use(req: any, res: any, next: () => void) {
    const accessToken = req.cookies?.access_token;
    const refreshToken = req.cookies?.refresh_token;

    if (accessToken && refreshToken) {
      const { error } = await this.supabase.auth.setSession({
        access_token: accessToken,
        refresh_token: refreshToken,
      });

      if (error) {
        console.error('Failed to set Supabase session: ', error.message);
      }
    } else {
      console.warn('No tokens found in cookies.');
    }

    next();
  }
}
