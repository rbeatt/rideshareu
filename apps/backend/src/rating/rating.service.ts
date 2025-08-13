import { HttpStatus, Injectable } from '@nestjs/common';
import { SupabaseClient } from '@supabase/supabase-js';
import { SupabaseProvider } from '../supabase/supabase.provider';
import { handleError } from '../utils/utils';

@Injectable()
export class RatingService {
  private supabase: SupabaseClient;

  constructor(private supabaseProvider: SupabaseProvider) {
    this.supabase = supabaseProvider.getClient();
  }

  async createRating(
    userId: string,
    commuteId: number,
    rating: number,
  ): Promise<any> {
    try {
      const exists = await this.ratingExists(userId, commuteId);
      if (exists) {
        return handleError(
          'Rating already exists',
          new Error('Rating already exists'),
          HttpStatus.CONFLICT,
        );
      }

      const { data, error } = await this.supabase.from('ratings').insert({
        user_id: userId,
        commute_id: commuteId,
        rating,
      });

      if (error) {
        return handleError('Error saving rating', error);
      }
      return data;
    } catch (error) {
      return handleError(
        'Error saving rating',
        error,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async getAverageRating(userId: string): Promise<number> {
    try {
      const { data, error } = await this.supabase.rpc('get_average_rating', {
        _user_id: userId,
      });

      if (error) {
        return handleError(
          `Error retrieving average rating for user with ID: ${userId}`,
          error,
        );
      }

      return data;
    } catch (error) {
      return handleError(
        `Error retrieving average rating for user with ID: ${userId}`,
        error,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async ratingExists(userId: string, commuteId: number): Promise<boolean> {
    try {
      const { data, error } = await this.supabase
        .from('ratings')
        .select('rating_id')
        .eq('user_id', userId)
        .eq('commute_id', commuteId)
        .maybeSingle();

      if (error) {
        return handleError('Error checking rating existence', error);
      }
      return !!data;
    } catch (error) {
      return handleError(
        'Error checking if rating exists',
        error,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
