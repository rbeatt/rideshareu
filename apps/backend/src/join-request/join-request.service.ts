import { HttpStatus, Injectable } from '@nestjs/common';
import { SupabaseClient } from '@supabase/supabase-js';
import { CommuteService } from '../commute/commute.service';
import { CommuteStatus } from '../dto/commute.dto';
import { JoinRequestStatus, JoinRequestType } from '../dto/join-request.dto';
import {
  CREATE_JOIN_REQUEST_SCHEMA,
  ORGANISER_JOIN_REQUEST_SCHEMA,
  PARTICIPANT_JOIN_REQUEST_SCHEMA,
} from '../schema/join-request.schema';
import { SupabaseProvider } from '../supabase/supabase.provider';
import { handleError, mapResponse } from '../utils/utils';

@Injectable()
export class JoinRequestService {
  private supabase: SupabaseClient;

  constructor(
    private supabaseProvider: SupabaseProvider,
    private commuteService: CommuteService,
  ) {
    this.supabase = this.supabaseProvider.getClient();
  }

  private organiserRequestSelect = `
  request_id, 
  request_status, 
  commutes!inner(
    user_id, 
    transport_mode, 
    available_seats, 
    departure_date_time, 
    universities(university_name), 
    start_locations(location_name)
  ), 
  user_profiles(first_name, last_name)
`;

  private participantRequestSelect = `
  request_id, 
  commute_id, 
  user_id, 
  created_at, 
  request_status, 
  commutes(
    transport_mode, 
    available_seats, 
    departure_date_time, 
    universities(university_name), 
    start_locations(location_name), 
    user_profiles(first_name, last_name)
  )
`;

  private buildSelectQuery(role: JoinRequestType): string {
    return role === JoinRequestType.PARTICIPANT
      ? this.participantRequestSelect
      : this.organiserRequestSelect;
  }

  async getJoinRequests(userId: string, role: JoinRequestType): Promise<any> {
    try {
      const selectQuery = this.buildSelectQuery(role);

      const { data, error } = await this.supabase
        .from('join_requests')
        .select(selectQuery)
        .eq(
          role === JoinRequestType.PARTICIPANT ? 'user_id' : 'commutes.user_id',
          userId,
        );

      if (error) {
        handleError(
          `Error fetching join requests for ${role}`,
          error,
          HttpStatus.INTERNAL_SERVER_ERROR,
        );
      }

      const schema =
        role === JoinRequestType.PARTICIPANT
          ? PARTICIPANT_JOIN_REQUEST_SCHEMA
          : ORGANISER_JOIN_REQUEST_SCHEMA;

      return mapResponse(data, schema);
    } catch (error) {
      handleError(
        `Failed to retrieve ${role} join requests`,
        error,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async createJoinRequest(userId: string, commuteId: number): Promise<any> {
    try {
      const exists = await this.joinRequestExists(userId, commuteId);
      if (exists) {
        handleError(
          'Join request already exists',
          undefined,
          HttpStatus.CONFLICT,
        );
      }

      const isCommuteNotStarted = await this.commuteService.isCommuteInStatus(
        commuteId,
        CommuteStatus.NOT_STARTED,
      );

      if (!isCommuteNotStarted) {
        handleError(
          'This commute is no longer available because it has already started or been cancelled.',
          undefined,
          HttpStatus.BAD_REQUEST,
        );
      }

      const { data, error } = await this.supabase
        .from('join_requests')
        .insert([{ user_id: userId, commute_id: commuteId }])
        .select();

      if (error) {
        handleError(
          'Could not create join request',
          error,
          HttpStatus.BAD_REQUEST,
        );
      }

      return mapResponse(data, CREATE_JOIN_REQUEST_SCHEMA)[0];
    } catch (error) {
      handleError(
        'Failed to create join request',
        error,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async changeRequestStatus(
    requestId: number,
    status: JoinRequestStatus,
  ): Promise<any> {
    try {
      const { data, error } = await this.supabase
        .from('join_requests')
        .update({ request_status: status })
        .eq('request_id', requestId);

      if (error) {
        handleError(
          `Error changing request status to ${status}`,
          error,
          HttpStatus.BAD_REQUEST,
        );
      }

      return data;
    } catch (error) {
      handleError(
        `Failed to change request status to ${status}`,
        error,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async joinRequestExists(userId: string, commuteId: number): Promise<boolean> {
    try {
      const { count, error } = await this.supabase
        .from('join_requests')
        .select('request_id', { count: 'exact', head: true })
        .eq('user_id', userId)
        .eq('commute_id', commuteId);

      if (error) {
        handleError(
          'Error checking join request existence',
          error,
          HttpStatus.BAD_REQUEST,
        );
      }

      return (count ?? 0) > 0;
    } catch (error) {
      handleError(
        'Failed to check join request existence',
        error,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
