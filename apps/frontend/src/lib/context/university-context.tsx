'use client';

import apiClient from '@lib/api-client';
import { DropdownOptions } from '@lib/types/dropdown-option';
import { University } from '@lib/types/university';
import axios from 'axios';
import { createContext, ReactNode, useContext, useState } from 'react';

interface UniversityContextProps {
  universityOptions: DropdownOptions[];
  university?: University;

  listAllUnis(): Promise<{
    success: boolean;
    universityOptions?: DropdownOptions[];
    message?: string;
  }>;

  isUniLoading: boolean;

  getUniversityById(universityId: number): Promise<void>;
}

const UniversityContext = createContext<UniversityContextProps | undefined>(
  undefined,
);

export const UniversityProvider = ({ children }: { children: ReactNode }) => {
  const [universityOptions, setUniversityOptions] = useState<DropdownOptions[]>(
    [],
  );
  const [university, setUniversity] = useState<University>();
  const [isUniLoading, setIsUniLoading] = useState(false);

  const listAllUnis = async () => {
    setIsUniLoading(true);
    try {
      const response = await apiClient.get('/university/list-all');
      if (response.status != 200 || !response.data) {
        return {
          success: false,
          message: 'Unable to retrieve universities',
        };
      }
      setUniversityOptions(
        response.data.map(
          (uni: { university_id: string; university_name: string }) => ({
            value: uni.university_id,
            label: uni.university_name,
          }),
        ),
      );
      return {
        success: true,
        universityOptions: universityOptions,
      };
    } catch (error) {
      const errorMessage =
        axios.isAxiosError(error) && error.response?.data?.message;
      return {
        success: false,
        message: errorMessage || 'An error occurred. Please try again.',
      };
    } finally {
      setIsUniLoading(false);
    }
  };

  const getUniversityById = async (universityId: number) => {
    setIsUniLoading(true);
    try {
      const response = await apiClient.get(`/university/${universityId}`);
      if (response.status !== 200 || !response.data) {
        throw new Error('Failed to fetch University by ID');
      }
      setUniversity(response.data);
    } catch (error) {
      console.error('Error fetching University by ID:', error);
    } finally {
      setIsUniLoading(false);
    }
  };

  return (
    <UniversityContext.Provider
      value={{
        universityOptions,
        listAllUnis,
        isUniLoading,
        university,
        getUniversityById,
      }}
    >
      {children}
    </UniversityContext.Provider>
  );
};

export const useUniversity = () => {
  const context = useContext(UniversityContext);
  if (!context) {
    throw new Error('useUniversity must be used within a UniversityProvider');
  }
  return context;
};
