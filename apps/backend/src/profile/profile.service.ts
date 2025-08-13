import { HttpStatus, Injectable } from '@nestjs/common';
import { SupabaseClient } from '@supabase/supabase-js';
import { UpdateUserProfileData, UserProfileData } from '../dto/profile.dto';
import { USER_SCHEMA } from '../schema/user.schema';
import { SupabaseProvider } from '../supabase/supabase.provider';
import {
  getAvatar,
  handleError,
  mapResponse,
  toSnakeCase,
} from '../utils/utils';

@Injectable()
export class ProfileService {
  private supabase: SupabaseClient;
  private readonly PROFILE_SELECT = `
    *,
    vehicles(make),
    emergency_contacts!user_profiles_emergency_contact_id_fkey(first_name, last_name, email),
    universities(university_name)
  `;

  constructor(private supabaseProvider: SupabaseProvider) {
    this.supabase = this.supabaseProvider.getClient();
  }

  async updateUserProfile(
    userId: string,
    profileData: UpdateUserProfileData,
  ): Promise<void> {
    const {
      emergencyFirstName,
      emergencyLastName,
      emergencyEmail,
      ...userProfile
    } = profileData;
    const snakeCaseData = this.prepareProfileData(userProfile);

    const { error } = await this.supabase
      .from('user_profiles')
      .update(snakeCaseData)
      .eq('user_id', userId);

    if (error) handleError('Profile update failed', error);

    const contactId = await this.updateEmergencyContact(
      userId,
      emergencyFirstName,
      emergencyLastName,
      emergencyEmail,
    );

    await this.linkEmergencyContact(userId, contactId);
  }

  async createUserProfile(
    userId: string,
    profileData: UpdateUserProfileData,
  ): Promise<void> {
    const {
      emergencyFirstName,
      emergencyLastName,
      emergencyEmail,
      ...userProfile
    } = profileData;
    const snakeCaseData = this.prepareProfileData(userProfile);

    const { error } = await this.supabase
      .from('user_profiles')
      .insert([{ user_id: userId, ...snakeCaseData }]);

    if (error) handleError('Profile creation failed', error);

    if (emergencyFirstName && emergencyLastName && emergencyEmail) {
      const contactId = await this.updateEmergencyContact(
        userId,
        emergencyFirstName,
        emergencyLastName,
        emergencyEmail,
      );
      await this.linkEmergencyContact(userId, contactId);
    }
  }

  private async updateEmergencyContact(
    userId: string,
    firstName?: string,
    lastName?: string,
    email?: string,
  ): Promise<number | null> {
    const { data: userProfile, error: userProfileError } = await this.supabase
      .from('user_profiles')
      .select('emergency_contact_id')
      .eq('user_id', userId)
      .maybeSingle();

    if (userProfileError)
      handleError('Error fetching user profile', userProfileError);

    let contactId = userProfile?.emergency_contact_id || null;

    if (contactId) {
      const { error: updateError } = await this.supabase
        .from('emergency_contacts')
        .update({ first_name: firstName, last_name: lastName, email })
        .eq('emergency_contact_id', contactId);

      if (updateError)
        handleError('Emergency contact update failed', updateError);
    } else if (firstName && lastName && email) {
      const { data, error } = await this.supabase
        .from('emergency_contacts')
        .insert([{ first_name: firstName, last_name: lastName, email }])
        .select('emergency_contact_id')
        .maybeSingle();

      if (error) handleError('Emergency contact insert failed', error);
      contactId = data?.emergency_contact_id ?? null;

      if (contactId) {
        await this.linkEmergencyContact(userId, contactId);
      }
    }

    return contactId;
  }

  private async linkEmergencyContact(
    userId: string,
    contactId: number | null,
  ): Promise<void> {
    if (!contactId) return;

    const { error } = await this.supabase
      .from('user_profiles')
      .update({ emergency_contact_id: contactId })
      .eq('user_id', userId);

    if (error) handleError('Failed to link emergency contact', error);
  }

  private prepareProfileData(data: Partial<UpdateUserProfileData>) {
    return toSnakeCase(data);
  }

  async viewUserProfile(userId: string): Promise<UserProfileData> {
    const { data, error } = await this.supabase
      .from('user_profiles')
      .select(this.PROFILE_SELECT)
      .eq('user_id', userId)
      .single();

    if (error) handleError('Failed to retrieve user profile', error);
    if (!data)
      handleError('User profile not found', null, HttpStatus.NOT_FOUND);

    return this.mapProfileData(data);
  }

  async hasUserProfile(userId: string): Promise<boolean> {
    const { count, error } = await this.supabase
      .from('user_profiles')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', userId);

    if (error) handleError('Failed to check user profile', error);
    return count === 1;
  }

  async uploadAvatar(userId: string, file: Express.Multer.File): Promise<void> {
    const { error } = await this.supabase.storage
      .from('avatars')
      .upload(`${userId}/avatar.png`, file.buffer, {
        contentType: 'image/png',
        cacheControl: '0',
        upsert: true,
      });

    if (error) handleError('Avatar upload failed', error);
  }

  async getFollowing(userId: string): Promise<string[]> {
    const { data, error } = await this.supabase
      .from('user_profiles')
      .select('following')
      .eq('user_id', userId)
      .single();

    if (error) handleError('Failed to retrieve following list', error);
    return data?.following || [];
  }

  async addFollowing(userId: string, followId: string): Promise<void> {
    const following = await this.getFollowing(userId);
    if (!following.includes(followId)) {
      await this.updateFollowingList(userId, [...following, followId]);
    }
  }

  async removeFollowing(userId: string, followId: string): Promise<void> {
    const following = await this.getFollowing(userId);
    await this.updateFollowingList(
      userId,
      following.filter((id) => id !== followId),
    );
  }

  async clearFollowing(userId: string): Promise<void> {
    await this.updateFollowingList(userId, []);
  }

  private async updateFollowingList(
    userId: string,
    updatedList: string[],
  ): Promise<void> {
    const { error } = await this.supabase
      .from('user_profiles')
      .update({ following: updatedList })
      .eq('user_id', userId);

    if (error) handleError('Following list update failed', error);
  }

  async getAllUsers(excludeUserId: string): Promise<UserProfileData[]> {
    const { data, error } = await this.supabase
      .from('user_profiles')
      .select(this.PROFILE_SELECT)
      .neq('user_id', excludeUserId);

    if (error) handleError('Failed to retrieve users', error);
    return Promise.all((data || []).map((d) => this.mapProfileData(d)));
  }

  private async mapProfileData(data: any): Promise<UserProfileData> {
    const profile = mapResponse<UserProfileData>([data], USER_SCHEMA)[0];
    profile.avatar = await getAvatar(this.supabase, data.user_id);

    if (data.emergency_contacts) {
      profile.emergencyFirstName = data.emergency_contacts.first_name;
      profile.emergencyLastName = data.emergency_contacts.last_name;
      profile.emergencyEmail = data.emergency_contacts.email;
    }

    return profile;
  }
}
