'use client';

import apiClient from '@lib/api-client';
import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useMemo,
} from 'react';

export interface FavouriteCommuteContextProps {
  addFavouriteCommute: (
    userId: string,
    commuteId: number,
  ) => Promise<{ success: boolean; message?: string }>;
  getUserFavouriteCommutes: (userId: string) => Promise<number[]>;
  deleteFavouriteCommute: (
    userId: string,
    commuteId: number,
  ) => Promise<{ success: boolean; message?: string }>;
}

const FavouriteCommuteContext = createContext<
  FavouriteCommuteContextProps | undefined
>(undefined);

export const FavouriteCommuteProvider = ({
  children,
}: {
  children: ReactNode;
}) => {
  const addFavouriteCommute = useCallback(
    async (userId: string, commuteId: number) => {
      try {
        const response = await apiClient.post('/favourite-commutes', {
          userId,
          commuteId,
        });
        if (response?.status === 201) {
          return { success: true };
        } else {
          return { success: false, message: 'Failed to add favourite commute' };
        }
      } catch (error) {
        console.error('Error adding favourite commute:', error);
        return {
          success: false,
          message: 'Error adding favourite commute',
        };
      }
    },
    [],
  );

  const getUserFavouriteCommutes = useCallback(async (userId: string) => {
    try {
      const response = await apiClient.get(
        `/favourite-commutes/user/${userId}`,
      );
      if (response.status === 200) {
        return response.data as number[];
      } else {
        return [];
      }
    } catch (error) {
      console.error('Error fetching favourite commutes:', error);
      return [];
    }
  }, []);

  const deleteFavouriteCommute = useCallback(
    async (userId: string, commuteId: number) => {
      try {
        const response = await apiClient.delete('/favourite-commutes', {
          data: { userId, commuteId },
        });
        if (response.status === 200) {
          return { success: true };
        } else {
          return {
            success: false,
            message: 'Failed to delete favourite commute',
          };
        }
      } catch (error) {
        console.error('Error deleting favourite commute:', error);
        return {
          success: false,
          message: 'Error deleting favourite commute',
        };
      }
    },
    [],
  );

  const value = useMemo(
    () => ({
      addFavouriteCommute,
      getUserFavouriteCommutes,
      deleteFavouriteCommute,
    }),
    [addFavouriteCommute, getUserFavouriteCommutes, deleteFavouriteCommute],
  );

  return (
    <FavouriteCommuteContext.Provider value={value}>
      {children}
    </FavouriteCommuteContext.Provider>
  );
};

export const useFavouriteCommute = () => {
  const context = useContext(FavouriteCommuteContext);
  if (!context) {
    throw new Error(
      'useFavouriteCommute must be used within a FavouriteCommuteProvider',
    );
  }
  return context;
};
