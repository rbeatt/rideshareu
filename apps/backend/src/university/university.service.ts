import { HttpStatus, Injectable } from '@nestjs/common';
import { SupabaseClient } from '@supabase/supabase-js';
import { UniversityData } from '../dto/university.dto';
import { UNIVERSITY_SCHEMA } from '../schema/university.schema';
import { SupabaseProvider } from '../supabase/supabase.provider';
import { handleError, mapResponse } from '../utils/utils';

@Injectable()
export class UniversityService {
  private supabase: SupabaseClient;
  constructor(private supabaseProvider: SupabaseProvider) {
    this.supabase = this.supabaseProvider.getClient();
  }

  async listAllUnis(): Promise<any> {
    const { data, error } = await this.supabase
      .from('universities')
      .select('university_id,university_name');

    if (error) handleError('Failed to retrieve universities', error);
    if (!data)
      handleError('universities not found', null, HttpStatus.NOT_FOUND);
    return data;
  }

  async getUniversityById(universityId: number): Promise<UniversityData> {
    const { data: universityData, error: universityError } = await this.supabase
      .from('universities')
      .select('*')
      .eq('university_id', universityId)
      .single();

    if (universityError)
      handleError('Unable to retreive university', universityError);
    if (!universityData)
      handleError('universities not found', null, HttpStatus.NOT_FOUND);
    return mapResponse<UniversityData>(universityData, UNIVERSITY_SCHEMA)[0];
  }
}
