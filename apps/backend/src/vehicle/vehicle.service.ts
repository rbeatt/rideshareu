import { HttpStatus, Injectable } from '@nestjs/common';
import { SupabaseClient } from '@supabase/supabase-js';
import { SupabaseProvider } from '../supabase/supabase.provider';
import { handleError } from '../utils/utils';

@Injectable()
export class VehicleService {
  private supabase: SupabaseClient;
  constructor(private supabaseProvider: SupabaseProvider) {
    this.supabase = this.supabaseProvider.getClient();
  }

  async viewVehicleMake(vehicleId: number): Promise<any> {
    const { data, error } = await this.supabase
      .from('vehicles')
      .select('make')
      .eq('vehicle_id', vehicleId)
      .single();

    if (error) handleError('Failed to retrieve vehicle make', error);
    if (!data)
      handleError('vehicle make not found', null, HttpStatus.NOT_FOUND);
    return data;
  }

  async viewAllMakes(): Promise<any> {
    const { data, error } = await this.supabase
      .from('vehicles_grouped_by_make')
      .select();

    if (error) handleError('Failed to retrieve vehicle makes', error);
    if (!data)
      handleError('vehicle makes not found', null, HttpStatus.NOT_FOUND);
    return data;
  }

  async viewInfoOfMake(vehicleMake: string): Promise<any> {
    const { data, error } = await this.supabase
      .from('vehicles')
      .select('vehicle_id, model, description')
      .eq('make', vehicleMake);

    if (error) handleError('Failed to retrieve vehicle info', error);
    if (!data)
      handleError('vehicle info not found', null, HttpStatus.NOT_FOUND);
    return data;
  }
}
