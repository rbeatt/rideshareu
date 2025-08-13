'use client';

import apiClient from '@lib/api-client';
import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useMemo,
} from 'react';

export interface RatingContextProps {
  createRating: (
    userId: string,
    commuteId: number,
    rating: number,
  ) => Promise<{ success: boolean; message?: string }>;
  getAverageRating: (userId: string) => Promise<number>;
  ratingExists: (userId: string, commuteId: number) => Promise<boolean>;
}

const RatingContext = createContext<RatingContextProps | undefined>(undefined);

export const RatingProvider = ({ children }: { children: ReactNode }) => {
  const createRating = useCallback(
    async (userId: string, commuteId: number, rating: number) => {
      try {
        const response = await apiClient.post('/ratings', {
          userId,
          commuteId,
          rating,
        });
        if (response?.status === 201) {
          return { success: true };
        } else {
          return { success: false, message: 'Failed to create rating' };
        }
      } catch (error) {
        console.error('Error creating rating:', error);
        return { success: false, message: 'Error creating rating' };
      }
    },
    [],
  );

  const getAverageRating = useCallback(async (userId: string) => {
    try {
      const response = await apiClient.get('/ratings/average', {
        params: { userId },
      });
      if (
        response.status === 200 &&
        response.data?.averageRating !== undefined
      ) {
        return response.data.averageRating;
      } else {
        return 0;
      }
    } catch (error) {
      console.error('Error getting average rating:', error);
      return 0;
    }
  }, []);

  const ratingExists = useCallback(
    async (userId: string, commuteId: number) => {
      try {
        const response = await apiClient.get('/ratings/rating-exists', {
          params: { userId, commuteId },
        });
        if (
          response.status === 200 &&
          typeof response.data.exists !== 'undefined'
        ) {
          return response.data.exists;
        } else {
          return false;
        }
      } catch (error) {
        console.error('Error checking rating existence:', error);
        return false;
      }
    },
    [],
  );

  const value = useMemo(
    () => ({
      createRating,
      getAverageRating,
      ratingExists,
    }),
    [createRating, getAverageRating, ratingExists],
  );

  return (
    <RatingContext.Provider value={value}>{children}</RatingContext.Provider>
  );
};

export const useRating = () => {
  const context = useContext(RatingContext);
  if (!context) {
    throw new Error('useRating must be used within a RatingProvider');
  }
  return context;
};
