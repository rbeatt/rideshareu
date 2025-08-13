'use client';

import apiClient from '@lib/api-client';
import { CreateUserProfile, UserProfile } from '@lib/types/user-profile';
import axios from 'axios';
import { createContext, ReactNode, useContext, useState } from 'react';

interface ProfileContextProps {
  userProfile: UserProfile | undefined;
  viewUserProfile: (userId: string) => Promise<{
    success: boolean;
    profile?: UserProfile;
    message?: string;
  }>;
  getAllUsers: (userId: string) => Promise<{
    success: boolean;
    profiles?: UserProfile[];
    message?: string;
  }>;
  createUserProfile: (createUserProfileData: CreateUserProfile) => Promise<{
    success: boolean;
    message?: string;
  }>;
  updateUserProfile: (updateUserProfileData: CreateUserProfile) => Promise<{
    success: boolean;
    message?: string;
  }>;
  hasUserProfile: (userId: string) => Promise<{
    success: boolean;
    profile?: boolean;
    message?: string;
  }>;
  isProfileLoading: boolean;
  uploadAvatar: (
    userId: string,
    file: File,
  ) => Promise<{
    success: boolean;
    message?: string;
  }>;
}

const ProfileContext = createContext<ProfileContextProps | undefined>(
  undefined,
);

export const ProfileProvider = ({ children }: { children: ReactNode }) => {
  const [userProfile, setUserProfile] = useState<UserProfile>();
  const [isLoading, setIsLoading] = useState(false);

  const viewUserProfile = async (userId: string) => {
    setIsLoading(true);
    try {
      const response = await apiClient.get(`/profile/view/${userId}`);
      setUserProfile(response.data);
      return {
        success: true,
        profile: response.data,
      };
    } catch (error) {
      const errorMessage =
        axios.isAxiosError(error) && error.response?.data?.message;
      return {
        success: false,
        message: errorMessage || 'An error occurred. Please try again.',
      };
    } finally {
      setIsLoading(false);
    }
  };

  const getAllUsers = async (userId: string) => {
    setIsLoading(true);
    try {
      const response = await apiClient.get(`/profile/all-users/${userId}`);
      return {
        success: true,
        profiles: response.data,
      };
    } catch (error) {
      const errorMessage =
        axios.isAxiosError(error) && error.response?.data?.message;
      return {
        success: false,
        message: errorMessage || 'An error occurred. Please try again.',
      };
    } finally {
      setIsLoading(false);
    }
  };

  const createUserProfile = async (
    createUserProfileData: CreateUserProfile,
  ) => {
    setIsLoading(true);
    try {
      const response = await apiClient.post(
        '/profile/create',
        createUserProfileData,
      );
      if (response.status === 201) {
        return { success: true };
      }
      return { success: false, message: 'Failed to create user profile' };
    } catch (error) {
      const errorMessage =
        axios.isAxiosError(error) && error.response?.data?.message;
      return {
        success: false,
        message: errorMessage || 'Error creating user profile',
      };
    } finally {
      setIsLoading(false);
    }
  };

  const updateUserProfile = async (
    updateUserProfileData: CreateUserProfile,
  ) => {
    setIsLoading(true);
    try {
      const response = await apiClient.post(
        '/profile/update',
        updateUserProfileData,
      );
      if (response.status === 201) {
        return { success: true };
      }
      return { success: false, message: 'Failed to update user profile' };
    } catch (error) {
      const errorMessage =
        axios.isAxiosError(error) && error.response?.data?.message;
      return {
        success: false,
        message: errorMessage || 'Error updating user profile',
      };
    } finally {
      setIsLoading(false);
    }
  };

  const hasUserProfile = async (userId: string) => {
    setIsLoading(true);
    try {
      const response = await apiClient.get(`/profile/has-profile/${userId}`);
      if (response.status === 200) {
        return {
          success: true,
          profile: response.data,
        };
      }
      return {
        success: false,
        message: 'Failed to verify user profile status',
      };
    } catch (error) {
      const errorMessage =
        axios.isAxiosError(error) && error.response?.data?.message;
      return {
        success: false,
        message: errorMessage || 'An error occurred. Please try again.',
      };
    } finally {
      setIsLoading(false);
    }
  };

  const uploadAvatar = async (userId: string, file: File) => {
    setIsLoading(true);
    try {
      const formData = new FormData();
      formData.append('avatar', file);

      const response = await apiClient.post(
        `/profile/upload-avatar/${userId}`,
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        },
      );

      if (response.status === 201) {
        return {
          success: true,
          message:
            'Avatar uploaded successfully. Please allow a few minutes for this update to take place',
        };
      }
      return { success: false, message: 'Failed to upload avatar' };
    } catch (error) {
      const errorMessage =
        axios.isAxiosError(error) && error.response?.data?.message;
      return {
        success: false,
        message: errorMessage || 'Error uploading avatar',
      };
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ProfileContext.Provider
      value={{
        userProfile,
        viewUserProfile,
        getAllUsers,
        createUserProfile,
        updateUserProfile,
        hasUserProfile,
        isProfileLoading: isLoading,
        uploadAvatar,
      }}
    >
      {children}
    </ProfileContext.Provider>
  );
};

export const useProfile = () => {
  const context = useContext(ProfileContext);
  if (!context) {
    throw new Error('useProfile must be used within a ProfileProvider');
  }
  return context;
};
