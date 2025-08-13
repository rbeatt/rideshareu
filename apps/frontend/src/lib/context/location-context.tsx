'use client';

import apiClient from '@lib/api-client';
import { StartLocation } from '@lib/types/location';
import axios from 'axios';
import { createContext, ReactNode, useContext, useState } from 'react';

interface StartLocationContextProps {
  startlocations: StartLocation[];
  isLoading: boolean;
  getStartLocations: () => Promise<{
    success: boolean;
    location?: StartLocation[];
    message?: string;
  }>;
}

const StartLocationContext = createContext<
  StartLocationContextProps | undefined
>(undefined);

export const StartLocationProvider = ({
  children,
}: {
  children: ReactNode;
}) => {
  const [startlocations, setStartLocations] = useState<StartLocation[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const getStartLocations = async () => {
    setIsLoading(true);
    try {
      const response = await apiClient.get('/location');
      setStartLocations(response.data);
      return {
        success: true,
        location: response.data,
      };
    } catch (error) {
      const errorMessage =
        axios.isAxiosError(error) && error.response?.data?.message;
      console.error('Error fetching start locations:', error);
      return {
        success: false,
        message: errorMessage || 'An error occurred. Please try again.',
      };
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <StartLocationContext.Provider
      value={{ startlocations, isLoading, getStartLocations }}
    >
      {children}
    </StartLocationContext.Provider>
  );
};

export const useStartLocation = () => {
  const context = useContext(StartLocationContext);
  if (!context) {
    throw new Error(
      'useStartLocation must be used within a StartLocationProvider',
    );
  }
  return context;
};
