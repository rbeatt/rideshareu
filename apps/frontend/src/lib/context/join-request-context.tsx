'use client';

import apiClient from '@lib/api-client';
import {
  JoinRequest,
  JoinRequestStatus,
  JoinRequestType,
  Requests,
} from '@lib/types/join-request';
import { createContext, ReactNode, useContext, useState } from 'react';

interface JoinRequestsByRole {
  pending: JoinRequest[];
  approved: JoinRequest[];
  rejected: JoinRequest[];
  cancelled?: JoinRequest[];
  expired?: JoinRequest[];
}

interface JoinRequestContextProps {
  requests: {
    organiser: JoinRequestsByRole;
    participant: JoinRequestsByRole;
  };
  joinRequestLoading: boolean;
  fetchRequests: (userId: string, role: JoinRequestType) => Promise<void>;
  changeRequestStatus: (
    requestId: number,
    status: JoinRequestStatus,
    role: JoinRequestType,
  ) => Promise<{ success: boolean; message?: string }>;
  createJoinRequest: (
    userId: string,
    commuteId: number,
  ) => Promise<{ success: boolean; message?: string }>;
}

const JoinRequestContext = createContext<JoinRequestContextProps | undefined>(
  undefined,
);

export const JoinRequestProvider = ({ children }: { children: ReactNode }) => {
  const [requests, setRequests] = useState<Requests>({
    organiser: { pending: [], approved: [], rejected: [] },
    participant: {
      pending: [],
      approved: [],
      rejected: [],
      cancelled: [],
      expired: [],
    },
  });

  const [joinRequestLoading, setJoinRequestLoading] = useState<boolean>(false);

  const fetchRequests = async (userId: string, role: keyof Requests) => {
    setJoinRequestLoading(true);
    try {
      const response = await apiClient.get('/join-requests', {
        params: { userId, role },
      });

      const requestList = response.data;

      setRequests((prev) => ({
        ...prev,
        [role]: {
          ...prev[role],
          pending: requestList.filter(
            (req: JoinRequest) => req.requestStatus === 'Pending',
          ),
          approved: requestList.filter(
            (req: JoinRequest) => req.requestStatus === 'Approved',
          ),
          rejected: requestList.filter(
            (req: JoinRequest) => req.requestStatus === 'Rejected',
          ),
          ...(role === 'participant' && {
            cancelled: requestList.filter(
              (req: JoinRequest) => req.requestStatus === 'Cancelled',
            ),
            expired: requestList.filter(
              (req: JoinRequest) => req.requestStatus === 'Expired',
            ),
          }),
        },
      }));
    } catch (err) {
      console.error(`Error fetching ${role} requests:`, err);
    } finally {
      setJoinRequestLoading(false);
    }
  };

  const changeRequestStatus = async (
    requestId: number,
    status: JoinRequestStatus,
    role: keyof Requests,
  ): Promise<{ success: boolean; message?: string }> => {
    setJoinRequestLoading(true);
    try {
      await apiClient.put(`/join-requests/${requestId}/status`, {
        status,
      });

      setRequests((prev) => {
        const updatedRoleRequests = { ...prev[role] };

        Object.keys(updatedRoleRequests).forEach((key) => {
          updatedRoleRequests[key as keyof typeof updatedRoleRequests] =
            updatedRoleRequests[key as keyof typeof updatedRoleRequests].filter(
              (req: JoinRequest) => req.requestId !== requestId,
            );
        });

        const originalRequest = Object.values(prev[role])
          .flat()
          .find((req) => req.requestId === requestId);

        if (!originalRequest) {
          console.error('Original request not found for update');
          return prev;
        }

        updatedRoleRequests[
          status.toLowerCase() as keyof typeof updatedRoleRequests
        ] = [
          ...(updatedRoleRequests[
            status.toLowerCase() as keyof typeof updatedRoleRequests
          ] || []),
          { ...originalRequest, requestStatus: status },
        ];

        return { ...prev, [role]: updatedRoleRequests };
      });

      return {
        success: true,
        message: `Request ${status.toLowerCase()} successfully.`,
      };
    } catch (err) {
      console.error('Error changing request status:', err);
      return {
        success: false,
        message: 'Failed to change join request status.',
      };
    } finally {
      setJoinRequestLoading(false);
    }
  };

  const createJoinRequest = async (
    userId: string,
    commuteId: number,
  ): Promise<{ success: boolean; message?: string }> => {
    setJoinRequestLoading(true);
    try {
      const response = await apiClient.post('/join-requests', {
        userId,
        commuteId,
      });

      if (response?.status === 201) {
        const newRequest = response.data;
        setRequests((prev) => ({
          ...prev,
          participant: {
            ...prev.participant,
            pending: [...prev.participant.pending, newRequest],
          },
        }));
        return { success: true };
      }

      return { success: false, message: 'Failed to join.' };
    } catch (error) {
      console.error('Error creating join request:', error);
      return { success: false, message: 'Network error occurred.' };
    } finally {
      setJoinRequestLoading(false);
    }
  };

  return (
    <JoinRequestContext.Provider
      value={{
        requests,
        joinRequestLoading,
        fetchRequests,
        changeRequestStatus,
        createJoinRequest,
      }}
    >
      {children}
    </JoinRequestContext.Provider>
  );
};

export const useJoinRequest = () => {
  const context = useContext(JoinRequestContext);
  if (!context) {
    throw new Error('useJoinRequest must be used within a JoinRequestProvider');
  }
  return context;
};
