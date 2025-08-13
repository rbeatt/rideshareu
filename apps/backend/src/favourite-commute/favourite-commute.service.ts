import { HttpStatus, Injectable } from '@nestjs/common';
import { SupabaseClient } from '@supabase/supabase-js';
import { SupabaseProvider } from '../supabase/supabase.provider';
import { handleError } from '../utils/utils';

@Injectable()
export class FavouriteCommuteService {
  private supabase: SupabaseClient;

  constructor(private supabaseProvider: SupabaseProvider) {
    this.supabase = supabaseProvider.getClient();
  }

  async addCommuteToFavourites(
    userId: string,
    commuteId: number,
  ): Promise<any> {
    try {
      const exists = await this.isCommuteInFavourites(userId, commuteId);
      if (exists) {
        return handleError(
          'Unable to add commute: it is already in the user’s favourites.',
          new Error('Commute already exists in favourites for this user'),
          HttpStatus.CONFLICT,
        );
      }

      const { data, error } = await this.supabase
        .from('favourite_commutes')
        .insert({ user_id: userId, commute_id: commuteId });

      if (error) {
        return handleError(
          'Failed to save the favourite commute: a database error occurred.',
          error,
        );
      }

      return data;
    } catch (error) {
      return handleError(
        'An unexpected error occurred while adding the commute to favourites.',
        error,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async getUserFavouriteCommutes(userId: string): Promise<number[]> {
    try {
      const { data, error } = await this.supabase
        .from('favourite_commutes')
        .select('commute_id')
        .eq('user_id', userId);

      if (error) {
        return handleError(
          'Error fetching favourite commutes for the user.',
          error,
        );
      }

      if (!data || data.length === 0) {
        return [];
      }

      return data.map((record: { commute_id: number }) => record.commute_id);
    } catch (error) {
      return handleError(
        'Unexpected error while fetching user favourite commutes.',
        error,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async isCommuteInFavourites(
    userId: string,
    commuteId: number,
  ): Promise<boolean> {
    try {
      const { data, error } = await this.supabase
        .from('favourite_commutes')
        .select('favourite_commute_id')
        .eq('user_id', userId)
        .eq('commute_id', commuteId)
        .maybeSingle();

      if (error) {
        return handleError(
          'Failed to verify if the commute is in the user’s favourites due to a database error',
          error,
        );
      }
      return !!data;
    } catch (error) {
      return handleError(
        'An unexpected error occurred while checking the favourite status of the commute.',
        error,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async deleteFavouriteCommute(
    userId: string,
    commuteId: number,
  ): Promise<any> {
    try {
      const { data, error } = await this.supabase
        .from('favourite_commutes')
        .delete()
        .eq('user_id', userId)
        .eq('commute_id', commuteId);
      if (error) {
        return handleError(
          'Failed to delete favourite commute.',
          error,
          HttpStatus.BAD_REQUEST,
        );
      }
      return data;
    } catch (error) {
      return handleError(
        'An unexpected error occurred while deleting the favourite commute.',
        error,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
