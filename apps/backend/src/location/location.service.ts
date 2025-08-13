import { HttpStatus, Injectable } from '@nestjs/common';
import { SupabaseClient } from '@supabase/supabase-js';
import { StartLocation } from '../dto/location.dto';
import { LOCATION_SCHEMA } from '../schema/location.schema';
import { SupabaseProvider } from '../supabase/supabase.provider';
import { handleError, mapResponse } from '../utils/utils';

@Injectable()
export class LocationService {
  private supabase: SupabaseClient;
  constructor(private supabaseProvider: SupabaseProvider) {
    this.supabase = this.supabaseProvider.getClient();
  }

  async getStartLocations(): Promise<StartLocation[]> {
    const { data: locationData, error: locationError } = await this.supabase
      .from('start_locations')
      .select('*');
    if (locationError)
      handleError('Failed to retrieve start locations', locationError);
    if (!locationData) {
      handleError('Start location not found', null, HttpStatus.NOT_FOUND);
    }

    return mapResponse<StartLocation>(locationData, LOCATION_SCHEMA);
  }
}
