'use client';

import apiClient from '@lib/api-client';
import { CommuteDetails } from '@lib/types/commute-combined';
import { CommuteStatus } from '@lib/types/commute-status';
import axios from 'axios';
import { createContext, ReactNode, useContext, useState } from 'react';
import { Commute, CommuteCreate, CommuteUpdate } from '../types/commute';

interface CommuteContextProps {
  commutes: Commute[];
  commute: Commute | undefined;
  commutesCombined: CommuteDetails[];
  commuteHistory: CommuteDetails[];
  joinedCommutes: CommuteDetails[];
  isLoading: boolean;
  createCommute: (
    commuteData: CommuteCreate,
  ) => Promise<{ success: boolean; message?: string }>;

  getCommuteById: (commuteId: number) => Promise<void>;
  getCommutesCombined: () => Promise<{ commutes: CommuteDetails[] }>;
  updateCommute: (
    commuteId: number,
    updateData: CommuteUpdate,
  ) => Promise<{ success: boolean; message?: string }>;

  cancelCommute: (
    commuteId: number,
  ) => Promise<{ success: boolean; message?: string }>;

  getUserCommuteCombinedByID: (userId: string) => Promise<void>;
  getUserCommuteByID: (userId: string) => Promise<void>;
  getCommuteHistory: (userId: string) => Promise<{ history: CommuteDetails[] }>;
  completeCommutes: () => Promise<{ success: boolean; message?: string }>;
  getJoinedCommutes: (userId: string) => Promise<{ joined: CommuteDetails[] }>;
}

const CommuteContext = createContext<CommuteContextProps | undefined>(
  undefined,
);

export const CommuteProvider = ({ children }: { children: ReactNode }) => {
  const [commutes, setCommutes] = useState<Commute[]>([]);
  const [commute, setCommute] = useState<Commute>();
  const [commutesCombined, setCommutesCombined] = useState<CommuteDetails[]>(
    [],
  );
  const [commuteHistory, setCommuteHistory] = useState<CommuteDetails[]>([]);
  const [joinedCommutes, setJoinedCommutes] = useState<CommuteDetails[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const getCommutesCombined = async () => {
    setIsLoading(true);
    try {
      const response = await apiClient.get('/commutes/combined');
      setCommutesCombined(response.data);
      return { commutes: (response.data as CommuteDetails[]) || [] };
    } catch (error) {
      console.error('Error fetching commutes:', error);
      return { commutes: [] };
    } finally {
      setIsLoading(false);
    }
  };

  const getCommuteById = async (commuteId: number) => {
    setIsLoading(true);
    try {
      const response = await apiClient.get(`/commutes/${commuteId}`);
      setCommute(response.data);
    } catch (error) {
      console.error('Error fetching commute by ID:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const createCommute = async (commuteData: CommuteCreate) => {
    setIsLoading(true);
    try {
      const response = await apiClient.post('/commutes', commuteData);
      if (response.status === 201) {
        const { commuteId } = response.data;
        return {
          success: true,
          message: 'Commute created successfully!',
          commuteId,
        };
      }
      return { success: false, message: 'Failed to create commute' };
    } catch (error) {
      const errorMessage =
        axios.isAxiosError(error) && error.response?.data?.message;
      return {
        success: false,
        message: errorMessage || 'Error creating commute',
      };
    } finally {
      setIsLoading(false);
    }
  };

  const updateCommute = async (
    commuteId: number,
    updateData: CommuteUpdate,
  ) => {
    setIsLoading(true);
    try {
      const response = await apiClient.post(
        `/commutes/${commuteId}`,
        updateData,
      );
      if (
        response.status === 200 ||
        response.status === 201 ||
        response.status === 204
      ) {
        setCommutes((prevCommutes) =>
          prevCommutes.map((c) =>
            c.commuteId === commuteId ? { ...c, ...updateData } : c,
          ),
        );
        return { success: true };
      }
      return { success: false, message: 'Failed to update commute' };
    } catch (error) {
      const errorMessage =
        axios.isAxiosError(error) && error.response?.data?.message;
      return {
        success: false,
        message: errorMessage || 'Error updating commute',
      };
    } finally {
      setIsLoading(false);
    }
  };

  const cancelCommute = async (commuteId: number) => {
    const updateData: Partial<CommuteUpdate> = {
      commuteStatus: CommuteStatus.CANCELLED,
    };
    setIsLoading(true);
    try {
      setCommutes((prevCommutes) =>
        prevCommutes.map((c) =>
          c.commuteId === commuteId ? { ...c, ...updateData } : c,
        ),
      );
      const response = await apiClient.post(
        `/commutes/cancel/${commuteId}`,
        updateData,
      );
      if (
        response.status === 200 ||
        response.status === 201 ||
        response.status === 204
      ) {
        setCommutes((prevCommutes) =>
          prevCommutes.map((c) =>
            c.commuteId === commuteId ? { ...c, ...updateData } : c,
          ),
        );
        return { success: true };
      }
      return { success: false, message: 'Failed to cancel commute' };
    } catch (error) {
      const errorMessage =
        axios.isAxiosError(error) && error.response?.data?.message;
      return {
        success: false,
        message: errorMessage || 'Error cancel commute',
      };
    } finally {
      setIsLoading(false);
    }
  };

  const getUserCommuteByID = async (userId: string) => {
    setIsLoading(true);
    try {
      const response = await apiClient.get(`/commutes/${userId}`);
      setCommutes(response.data);
    } catch (error) {
      console.error('Error fetching commutes:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getUserCommuteCombinedByID = async (userId: string) => {
    setIsLoading(true);
    try {
      const response = await apiClient.get(`/commutes/user/${userId}/combined`);
      setCommutesCombined(response?.data || []);
    } catch (error) {
      console.error('Error fetching combined commute:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getCommuteHistory = async (userId: string) => {
    setIsLoading(true);
    try {
      const response = await apiClient.get(`/commutes/user/${userId}/history`);
      setCommuteHistory(response.data || []);
      return { history: (response?.data as CommuteDetails[]) || [] };
    } catch (error) {
      console.error('Error fetching commute history:', error);
      return { history: [] };
    } finally {
      setIsLoading(false);
    }
  };

  const getJoinedCommutes = async (userId: string) => {
    setIsLoading(true);
    try {
      const response = await apiClient.get(`/commutes/user/${userId}/joined`);
      setJoinedCommutes(response.data || []);
      return { joined: (response?.data as CommuteDetails[]) || [] };
    } catch (error) {
      console.error('Error fetching commutes joined:', error);
      return { joined: [] };
    } finally {
      setIsLoading(false);
    }
  };

  const completeCommutes = async () => {
    setIsLoading(true);
    try {
      const response = await apiClient.post(`/commutes/complete`);
      if (
        response.status === 200 ||
        response.status === 201 ||
        response.status === 204
      ) {
        return { success: true };
      }
      return {
        success: false,
        message: 'Failed to complete past-due commutes',
      };
    } catch (error) {
      const errorMessage =
        axios.isAxiosError(error) && error.response?.data?.message;
      return {
        success: false,
        message: errorMessage || 'Error completing past-due commutes',
      };
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <CommuteContext.Provider
      value={{
        commutes,
        commute,
        commutesCombined,
        commuteHistory,
        joinedCommutes,
        isLoading,
        createCommute,
        getCommuteById,
        getCommutesCombined,
        updateCommute,
        cancelCommute,
        getUserCommuteByID,
        getUserCommuteCombinedByID,
        getCommuteHistory,
        completeCommutes,
        getJoinedCommutes,
      }}
    >
      {children}
    </CommuteContext.Provider>
  );
};

export const useCommute = () => {
  const context = useContext(CommuteContext);
  if (!context) {
    throw new Error('useCommute must be used within a CommuteProvider');
  }
  return context;
};
