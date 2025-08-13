'use client';

import apiClient from '@lib/api-client';
import axios from 'axios';
import { createContext, ReactNode, useContext, useState } from 'react';

interface FollowContextProps {
  getFollowing: (
    userId: string,
  ) => Promise<{ success: boolean; following?: string[]; message?: string }>;
  addFollowing: (
    userId: string,
    followId: string,
  ) => Promise<{ success: boolean; message?: string }>;
  removeFollowing: (
    userId: string,
    followId: string,
  ) => Promise<{ success: boolean; message?: string }>;
  clearFollowing: (
    userId: string,
  ) => Promise<{ success: boolean; message?: string }>;
  isFollowingLoading: boolean;
}

const FollowContext = createContext<FollowContextProps | undefined>(undefined);

export const FollowProvider = ({ children }: { children: ReactNode }) => {
  const [isLoading, setIsLoading] = useState(false);

  const getFollowing = async (userId: string) => {
    setIsLoading(true);
    try {
      const response = await apiClient.get(`/profile/following/${userId}`);
      return { success: true, following: response.data };
    } catch (error) {
      const errorMessage =
        axios.isAxiosError(error) && error.response?.data?.message;
      return {
        success: false,
        message: errorMessage || 'Failed to fetch following list',
      };
    } finally {
      setIsLoading(false);
    }
  };

  const addFollowing = async (userId: string, followId: string) => {
    setIsLoading(true);
    try {
      await apiClient.post(`/profile/following/${userId}/add/${followId}`);
      return { success: true, message: 'User followed successfully' };
    } catch (error) {
      const errorMessage =
        axios.isAxiosError(error) && error.response?.data?.message;
      return {
        success: false,
        message: errorMessage || 'Failed to follow user',
      };
    } finally {
      setIsLoading(false);
    }
  };

  const removeFollowing = async (userId: string, followId: string) => {
    setIsLoading(true);
    try {
      await apiClient.post(`/profile/following/${userId}/delete/${followId}`);
      return { success: true, message: 'User unfollowed successfully' };
    } catch (error) {
      const errorMessage =
        axios.isAxiosError(error) && error.response?.data?.message;
      return {
        success: false,
        message: errorMessage || 'Failed to unfollow user',
      };
    } finally {
      setIsLoading(false);
    }
  };

  const clearFollowing = async (userId: string) => {
    setIsLoading(true);
    try {
      await apiClient.post(`/profile/following/${userId}/delete-all`);
      return { success: true, message: 'Following list cleared' };
    } catch (error) {
      const errorMessage =
        axios.isAxiosError(error) && error.response?.data?.message;
      return {
        success: false,
        message: errorMessage || 'Failed to clear following list',
      };
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <FollowContext.Provider
      value={{
        getFollowing,
        addFollowing,
        removeFollowing,
        clearFollowing,
        isFollowingLoading: isLoading,
      }}
    >
      {children}
    </FollowContext.Provider>
  );
};

export const useFollow = () => {
  const context = useContext(FollowContext);
  if (!context) {
    throw new Error('useFollow must be used within a FollowProvider');
  }
  return context;
};
