'use client';

import apiClient from '@lib/api-client';
import axios from 'axios';
import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useMemo,
  useState,
} from 'react';

export interface GetStripeCustomerResult {
  success: boolean;
  stripeCustomerId?: string;
  message?: string;
}

interface StripeCustomerContextProps {
  stripeCustomerId?: string;
  getStripeCustomerId: (userId: string) => Promise<GetStripeCustomerResult>;
  refreshStripeCustomer: () => Promise<void>;
}

const StripeCustomerContext = createContext<
  StripeCustomerContextProps | undefined
>(undefined);

export const StripeCustomerProvider = ({
  children,
}: {
  children: ReactNode;
}) => {
  const [stripeCustomerId, setStripeCustomerId] = useState<
    string | undefined
  >();
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);

  const getStripeCustomerId = useCallback(
    async (userId: string): Promise<GetStripeCustomerResult> => {
      try {
        setCurrentUserId(userId);
        const response = await apiClient.get(
          '/stripe-customer/stripe-customer-id',
          {
            params: { userId },
          },
        );
        if (response.status === 200 && response.data?.stripeCustomerId) {
          setStripeCustomerId(response.data.stripeCustomerId);
          return {
            success: true,
            stripeCustomerId: response.data.stripeCustomerId,
          };
        } else {
          return {
            success: false,
            message: 'Failed to retrieve Stripe customer ID',
          };
        }
      } catch (err) {
        const errorMessage =
          axios.isAxiosError(err) && err.response?.data?.message
            ? err.response.data.message
            : 'Error retrieving Stripe customer ID';
        return { success: false, message: errorMessage };
      }
    },
    [],
  );

  const refreshStripeCustomer = useCallback(async () => {
    if (currentUserId) {
      await getStripeCustomerId(currentUserId);
    }
  }, [currentUserId, getStripeCustomerId]);

  const value = useMemo(
    () => ({
      stripeCustomerId,
      getStripeCustomerId,
      refreshStripeCustomer,
    }),
    [stripeCustomerId, getStripeCustomerId, refreshStripeCustomer],
  );

  return (
    <StripeCustomerContext.Provider value={value}>
      {children}
    </StripeCustomerContext.Provider>
  );
};

export const useStripeCustomer = () => {
  const context = useContext(StripeCustomerContext);
  if (!context) {
    throw new Error(
      'useStripeCustomer must be used within a StripeCustomerProvider',
    );
  }
  return context;
};
