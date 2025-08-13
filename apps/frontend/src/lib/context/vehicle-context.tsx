'use client';

import apiClient from '@lib/api-client';
import { DropdownOptions } from '@lib/types/dropdown-option';
import { VehicleMake } from '@lib/types/vehicle';
import { toTitleCase } from '@lib/utils';
import axios from 'axios';
import { createContext, ReactNode, useContext, useState } from 'react';

interface VehicleContextProps {
  vehicleDescOptions: DropdownOptions[];
  vehicleOptions: DropdownOptions[];
  vehicleMake: VehicleMake | undefined;

  viewVehicleMake(vehicleId: number): Promise<{
    success: boolean;
    make?: VehicleMake;
    message?: string;
  }>;

  listAllMakes(): Promise<{
    success: boolean;
    message?: string;
  }>;

  infoForMake(vehicleMake: string): Promise<{
    success: boolean;
    message?: string;
  }>;

  isVehicleLoading: boolean;
}

const VehicleContext = createContext<VehicleContextProps | undefined>(
  undefined,
);

export const VehicleProvider = ({ children }: { children: ReactNode }) => {
  const [vehicleMake, setVehicleMake] = useState<VehicleMake>();
  const [vehicleOptions, setVehicleOptions] = useState<DropdownOptions[]>([]);
  const [vehicleDescOptions, setVehicleDescOptions] = useState<
    DropdownOptions[]
  >([]);
  const [isLoading, setIsLoading] = useState(false);

  const viewVehicleMake = async (vehicleId: number) => {
    setIsLoading(true);
    try {
      const response = await apiClient.get(`/vehicle/make/${vehicleId}`);
      setVehicleMake(response.data);
      return {
        success: true,
        make: response.data,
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

  const listAllMakes = async () => {
    setIsLoading(true);
    try {
      const response = await apiClient.get('/vehicle/all-makes');
      if (response.status != 200 || !response.data) {
        return {
          success: false,
          message: 'Unable to retrieve vehicle makes',
        };
      }
      setVehicleOptions(
        response.data.map((vehicle: { make: string }) => ({
          value: vehicle.make,
          label: toTitleCase(vehicle.make),
        })),
      );
      return {
        success: true,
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

  const infoForMake = async (vehicleMake: string) => {
    setIsLoading(true);
    try {
      const response = await apiClient.get(`/vehicle/info/${vehicleMake}`);
      if (response.status != 200 || !response.data) {
        return {
          success: false,
          message: 'Unable to retrieve vehicle information',
        };
      }
      setVehicleDescOptions(
        response.data.map(
          (vehicle: {
            vehicle_id: string;
            model: string;
            description: string;
          }) => ({
            value: vehicle.vehicle_id,
            label: vehicle.model + ' - ' + vehicle.description,
          }),
        ),
      );
      return {
        success: true,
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

  return (
    <VehicleContext.Provider
      value={{
        vehicleDescOptions,
        vehicleOptions,
        vehicleMake,
        viewVehicleMake,
        listAllMakes,
        infoForMake,
        isVehicleLoading: isLoading,
      }}
    >
      {children}
    </VehicleContext.Provider>
  );
};

export const useVehicle = () => {
  const context = useContext(VehicleContext);
  if (!context) {
    throw new Error('useVehicle must be used within a VehicleProvider');
  }
  return context;
};
