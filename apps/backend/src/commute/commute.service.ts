import { HttpStatus, Injectable } from '@nestjs/common';
import { SupabaseClient } from '@supabase/supabase-js';
import { CommuteCreate, CommuteData, CommuteStatus } from '../dto/commute.dto';
import { CommuteDetails } from '../dto/commutecombined.dto';
import { JoinRequestStatus } from '../dto/join-request.dto';
import {
  COMMUTE_BY_ID_SCHEMA,
  COMMUTE_HISTORY_SCHEMA,
  COMMUTES_COMBINED_SCHEMA,
  CREATE_COMMUTE_SCHEMA,
  USER_COMMUTES_COMBINED_BY_ID_SCHEMA,
} from '../schema/commute.schema';
import { SupabaseProvider } from '../supabase/supabase.provider';
import {
  handleError,
  mapAvatarsToCommutes,
  mapResponse,
  toSnakeCase,
} from '../utils/utils';

@Injectable()
export class CommuteService {
  private supabase: SupabaseClient;

  constructor(private supabaseProvider: SupabaseProvider) {
    this.supabase = this.supabaseProvider.getClient();
  }

  async isCommuteInStatus(
    commuteId: number,
    commuteStatus: CommuteStatus,
  ): Promise<any> {
    const commute: CommuteData = await this.getCommuteById(commuteId);
    const status = commute.commuteStatus;
    return status === commuteStatus;
  }

  async createCommute(commuteData: CommuteCreate): Promise<any> {
    const snakeCaseData = toSnakeCase(commuteData);

    const { data, error } = await this.supabase
      .from('commutes')
      .insert([snakeCaseData])
      .select('commute_id')
      .single();

    if (error) {
      handleError('Error creating commute', error);
    }

    const commuteId = data?.commute_id;

    const { data: fullCommuteData, error: fullDataError } = await this.supabase
      .from('commutes')
      .select(
        `*, 
      start_locations: start_location_id(
      location_id,
      location_name,
      coordinates
      ),
      universities: university_id(
      university_id,
      university_name,
      coordinates
      ),
      vehicles: vehicle_id(vehicle_id, make, model, description, transmission, engine_capacity,fuel_costs: fuel_costs(fuel_cost_id,rate_per_mile))
    `,
      )
      .eq('commute_id', commuteId)
      .single();

    if (fullDataError) {
      handleError('Error fetching full commute data', fullDataError);
    }

    if (!fullCommuteData) {
      handleError('No commutes found', null, HttpStatus.NOT_FOUND);
    }

    return mapResponse<CommuteData>(
      [fullCommuteData],
      CREATE_COMMUTE_SCHEMA,
    )[0];
  }

  async completeCommutes(): Promise<void> {
    const today = new Date().toISOString();
    const updateData = {
      commute_status: CommuteStatus.COMPLETED,
    };
    const { error } = await this.supabase
      .from('commutes')
      .update(updateData)
      .lt('departure_date_time', today)
      .eq('commute_status', CommuteStatus.NOT_STARTED);

    if (error)
      handleError(`Error fetching user commutes with error: ${error.message}`);
    return;
  }

  async getCommuteById(commuteId: number): Promise<CommuteData> {
    const { data: commuteData, error: commuteError } = await this.supabase
      .from('commutes')
      .select('*')
      .eq('commute_id', commuteId)
      .single();
    if (commuteError) handleError('Failed to retrieve commute', commuteError);
    if (!commuteData)
      handleError('Commute not found', null, HttpStatus.NOT_FOUND);

    return mapResponse<CommuteData>([commuteData], COMMUTE_BY_ID_SCHEMA)[0];
  }

  async getCommutesCombined(): Promise<CommuteDetails[]> {
    const { data: commuteData, error: commuteError } = await this.supabase
      .from('commutes')
      .select(
        `
      *,
      user_profiles: user_id(
      user_id,
      first_name,
      last_name
      ),
      start_locations: start_location_id(
      location_id,
      location_name
      ),
      universities: university_id(
      university_id,
      university_name
      ),
      vehicles: vehicle_id (
        vehicle_id,
        make,
        model,
        description,
        transmission,
        engine_capacity
      ),
      commute_costs: commute_costs!commute_costs_commute_id_fkey(
      cost_per_person 
      )
    `,
      )
      .eq('commute_status', CommuteStatus.NOT_STARTED)
      .gt('departure_date_time', new Date().toISOString());

    if (commuteError) handleError('Error fetching commutes', commuteError);

    const commutes = mapResponse<CommuteDetails>(
      commuteData,
      COMMUTES_COMBINED_SCHEMA,
    );

    return await mapAvatarsToCommutes(this.supabase, commutes);
  }

  async updateCommute(
    commuteId: number,
    updateData: Partial<CommuteData>,
  ): Promise<void> {
    const snakeCaseData = toSnakeCase(updateData);
    const { data, error } = await this.supabase
      .from('commutes')
      .update(snakeCaseData)
      .eq('commute_id', commuteId);

    if (error) handleError('Commute update failed', error);
    if (!data) {
      return null;
    }
    return data;
  }

  async cancelCommute(commuteId: number): Promise<void> {
    const updateData: Partial<CommuteData> = {
      commuteStatus: CommuteStatus.CANCELLED,
    };
    const snakeCaseData = toSnakeCase(updateData);
    const { data, error } = await this.supabase
      .from('commutes')
      .update(snakeCaseData)
      .eq('commute_id', commuteId);

    if (error) handleError('Commute deletion failed', error);
    if (!data) {
      return null;
    }
    return;
  }

  async getUserCommutes(userId: string): Promise<any[]> {
    const { data, error } = await this.supabase
      .from('commutes')
      .select('*')
      .eq('user_id', userId);

    if (error) handleError('Failed to retrieve user commutes', error);
    return data as CommuteData[];
  }

  async getUserCommutesCombinedById(userId: string): Promise<CommuteDetails[]> {
    const { data: commuteData, error: commuteError } = await this.supabase
      .from('commutes')
      .select(
        `
      *,
      user_profiles: user_id(
      user_id,
      first_name,
      last_name
      ),
      start_locations: start_location_id(
      location_id,
      location_name
      ),
      universities: university_id(
      university_id,
      university_name
      ),
      vehicles: vehicle_id (
        vehicle_id,
        make,
        model,
        description,
        fuel_cost_id,
        transmission,
        engine_capacity
      ),
      commute_costs: commute_costs!commute_costs_commute_id_fkey(
      commute_id,
      cost_per_person
      )
    `,
      )
      .gt('departure_date_time', new Date().toISOString())
      .match({ user_id: userId, commute_status: CommuteStatus.NOT_STARTED });

    if (commuteError) handleError('Error fetching user commutes', commuteError);

    if (!commuteData || commuteData.length == 0) {
      handleError('No commutes found for user', null, HttpStatus.NOT_FOUND);
    }

    const commutes = mapResponse<CommuteDetails>(
      commuteData,
      USER_COMMUTES_COMBINED_BY_ID_SCHEMA,
    );

    return await mapAvatarsToCommutes(this.supabase, commutes);
  }

  async getCommuteHistory(userId: string): Promise<CommuteDetails[]> {
    const { data, error } = await this.supabase
      .from('join_requests')
      .select('commute_id, user_id, request_status')
      .match({ user_id: userId, request_status: JoinRequestStatus.APPROVED });

    if (error) handleError('Error fetching commute history', error);

    const commuteIds = data.map((request) => request.commute_id);

    const { data: commuteData, error: commuteError } = await this.supabase
      .from('commutes')
      .select(
        `
      *,
      user_profiles: user_id(
      user_id,
      first_name,
      last_name
      ),
      start_locations: start_location_id(
      location_id,
      location_name
      ),
      universities: university_id(
      university_id,
      university_name
      ),
      vehicles: vehicle_id (
        vehicle_id,
        make,
        model,
        description
      ),
      commute_costs: commute_costs!commute_costs_commute_id_fkey(
      commute_id,
      cost_per_person
      )
    `,
      )
      .in('commute_status', [CommuteStatus.COMPLETED, CommuteStatus.CANCELLED])
      .or(`user_id.eq.${userId}, commute_id.in.(${commuteIds.join(',')})`);

    if (commuteError)
      handleError('Error fetching commute history', commuteError);

    if (!commuteData) {
      handleError('No commutes found for user', null, HttpStatus.NOT_FOUND);
    }

    const commutes = mapResponse<CommuteDetails>(
      commuteData,
      COMMUTE_HISTORY_SCHEMA,
    );

    return await mapAvatarsToCommutes(this.supabase, commutes);
  }

  async getJoinedCommutes(userId: string): Promise<CommuteDetails[]> {
    const { data, error } = await this.supabase
      .from('join_requests')
      .select('commute_id, user_id, request_status')
      .match({ user_id: userId, request_status: JoinRequestStatus.APPROVED });

    if (error) handleError('Error fetching commute history', error);

    const commuteIds = data.map((request) => request.commute_id);

    const { data: commuteData, error: commuteError } = await this.supabase
      .from('commutes')
      .select(
        `
      *,
      user_profiles: user_id(
      user_id,
      first_name,
      last_name
      ),
      start_locations: start_location_id(
      location_id,
      location_name
      ),
      universities: university_id(
      university_id,
      university_name
      ),
      vehicles: vehicle_id (
        vehicle_id,
        make,
        model,
        description
      ),
      commute_costs: commute_costs!commute_costs_commute_id_fkey(
      commute_id,
      cost_per_person
      )
    `,
      )
      .eq('commute_status', CommuteStatus.NOT_STARTED)
      .in('commute_id', commuteIds);

    if (commuteError)
      handleError('Error fetching joined commutes', commuteError);

    if (!commuteData) {
      handleError('No commutes found for user', null, HttpStatus.NOT_FOUND);
    }

    const commutes = mapResponse<CommuteDetails>(
      commuteData,
      USER_COMMUTES_COMBINED_BY_ID_SCHEMA,
    );

    return await mapAvatarsToCommutes(this.supabase, commutes);
  }
}
