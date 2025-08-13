import { Injectable } from '@nestjs/common';
import { SupabaseClient } from '@supabase/supabase-js';
import { SupabaseProvider } from '../supabase/supabase.provider';

@Injectable()
export class SupabaseHealthService {
  private supabase: SupabaseClient;

  constructor(private supabaseProvider: SupabaseProvider) {
    this.supabase = supabaseProvider.getClient();
  }

  async checkSupabaseHealth() {
    const startTime = Date.now();

    try {
      const { error } = await this.supabase.rpc('pg_ping');

      const responseTime = Date.now() - startTime;

      if (error) {
        return {
          status: 'error',
          details: {
            supabase: {
              status: 'down',
              message: 'Supabase connection failed',
              responseTime: `${responseTime}ms`,
              error: error.message,
            },
          },
        };
      }

      return {
        status: 'ok',
        details: {
          supabase: {
            status: 'up',
            message: 'Supabase is healthy',
            responseTime: `${responseTime}ms`,
          },
        },
      };
    } catch (err) {
      const responseTime = Date.now() - startTime;

      return {
        status: 'error',
        details: {
          supabase: {
            status: 'down',
            message: 'Supabase health check failed',
            error: err.message,
            responseTime: `${responseTime}ms`,
          },
        },
      };
    }
  }
}
