'use client';

import apiClient from '@lib/api-client';
import axios from 'axios';
import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useMemo,
} from 'react';

export interface CreateSetupSessionParams {
  userId: string;
  commuteId?: number;
  stripeCustomerId?: string;
  successUrl: string;
  cancelUrl: string;
}

export interface CreateSetupSessionResult {
  success: boolean;
  checkoutUrl?: string;
  message?: string;
}

export interface ChargeCustomerParams {
  customerId: string;
  userId: string;
  commuteId: number;
  amount: number;
  currency: string;
  paymentMethodId?: string;
}

export interface ChargeCustomerResult {
  success: boolean;
  paymentIntentId?: string;
  message?: string;
}

interface StripeContextProps {
  createSetupSession: (
    params: CreateSetupSessionParams,
  ) => Promise<CreateSetupSessionResult>;
  chargeCustomer: (
    params: ChargeCustomerParams,
  ) => Promise<ChargeCustomerResult>;
}

const StripeContext = createContext<StripeContextProps | undefined>(undefined);

export const StripeProvider = ({ children }: { children: ReactNode }) => {
  const createSetupSession = useCallback(
    async ({
      userId,
      commuteId,
      stripeCustomerId,
      successUrl,
      cancelUrl,
    }: CreateSetupSessionParams): Promise<CreateSetupSessionResult> => {
      try {
        const response = await apiClient.post('/stripe/create-setup-session', {
          userId,
          commuteId,
          stripeCustomerId,
          successUrl,
          cancelUrl,
        });
        if (response.status === 201 && response.data.checkoutUrl) {
          return { success: true, checkoutUrl: response.data.checkoutUrl };
        } else {
          return { success: false, message: 'Failed to create setup session' };
        }
      } catch (err) {
        const errorMessage =
          axios.isAxiosError(err) && err.response?.data?.message
            ? err.response.data.message
            : 'Error creating setup session';
        return { success: false, message: errorMessage };
      }
    },
    [],
  );

  const chargeCustomer = useCallback(
    async ({
      customerId,
      userId,
      commuteId,
      amount,
      currency,
      paymentMethodId,
    }: ChargeCustomerParams): Promise<ChargeCustomerResult> => {
      try {
        const response = await apiClient.post('/stripe/charge-customer', {
          customerId,
          userId,
          commuteId,
          amount,
          currency,
          paymentMethodId,
        });
        if (response.status === 201 && response.data.paymentIntent) {
          return {
            success: true,
            paymentIntentId: response.data.paymentIntent.id,
          };
        } else {
          return { success: false, message: 'Failed to charge customer' };
        }
      } catch (err) {
        const errorMessage =
          axios.isAxiosError(err) && err.response?.data?.message
            ? err.response.data.message
            : 'Error charging customer';
        return { success: false, message: errorMessage };
      }
    },
    [],
  );

  const value = useMemo(
    () => ({ createSetupSession, chargeCustomer }),
    [createSetupSession, chargeCustomer],
  );

  return (
    <StripeContext.Provider value={value}>{children}</StripeContext.Provider>
  );
};

export const useStripe = () => {
  const context = useContext(StripeContext);
  if (!context) {
    throw new Error('useStripe must be used within a StripeProvider');
  }
  return context;
};
