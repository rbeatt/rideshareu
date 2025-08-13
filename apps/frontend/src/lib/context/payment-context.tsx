'use client';

import apiClient from '@lib/api-client';
import { useStripeCustomer } from '@lib/context/stripe-customer-context';
import { useSocket } from '@lib/hooks/socket';
import { Payment, PaymentType, PendingPayment } from '@lib/types/payment';
import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

export interface PaymentContextProps {
  payments: { payer: Payment[]; payee: Payment[]; pending: PendingPayment[] };
  getPayments: (userId: string, paymentType: PaymentType) => Promise<void>;
  addPendingPayment: (userId: string, commuteId: number) => Promise<void>;
  initiatePayment: (
    commuteId: number,
    onSuccess: () => void,
    onFailure: () => void,
  ) => void;
  joinPayment: (userId: string) => void;
  removePendingPayment: (paymentId: number) => void;
  initiatePaymentUpdate: (onSuccess: () => void, onFailure: () => void) => void;
}

const PaymentContext = createContext<PaymentContextProps | undefined>(
  undefined,
);

export const PaymentProvider = ({ children }: { children: ReactNode }) => {
  const [payments, setPayments] = useState<{
    payer: Payment[];
    payee: Payment[];
    pending: PendingPayment[];
  }>({
    payer: [],
    payee: [],
    pending: [],
  });

  const pendingCommuteIdRef = useRef<number | null>(null);
  const paymentSuccessCallbackRef = useRef<(() => void) | null>(null);
  const paymentFailureCallbackRef = useRef<(() => void) | null>(null);
  const pendingUpdateRef = useRef<boolean>(false);
  const updateSuccessCallbackRef = useRef<(() => void) | null>(null);
  const updateFailureCallbackRef = useRef<(() => void) | null>(null);

  const socket = useSocket();
  const { refreshStripeCustomer } = useStripeCustomer();

  const resetCallbacks = useCallback(() => {
    pendingCommuteIdRef.current = null;
    paymentSuccessCallbackRef.current = null;
    paymentFailureCallbackRef.current = null;
    pendingUpdateRef.current = false;
    updateSuccessCallbackRef.current = null;
    updateFailureCallbackRef.current = null;
  }, []);

  const initiatePaymentUpdate = useCallback(
    (onSuccess: () => void, onFailure: () => void) => {
      pendingUpdateRef.current = true;
      updateSuccessCallbackRef.current = onSuccess;
      updateFailureCallbackRef.current = onFailure;
    },
    [],
  );

  const addPendingPayment = useCallback(
    async (userId: string, commuteId: number) => {
      try {
        const response = await apiClient.post('/payments/create-pending', {
          userId,
          commuteId,
        });
        if (response?.status === 201) {
          setPayments((prev) => ({
            ...prev,
            pending: [...prev.pending, response.data],
          }));
        }
      } catch (error) {
        console.error('Error adding pending payment:', error);
        throw error;
      }
    },
    [],
  );

  const getPayments = useCallback(async (userId: string, type: PaymentType) => {
    try {
      const response = await apiClient.get('/payments/get-payments', {
        params: { userId, type },
      });
      if (response?.status === 200) {
        setPayments((prev) => ({ ...prev, [type]: response.data?.payments }));
      }
    } catch (err) {
      console.error(`Error fetching ${type} payments:`, err);
    }
  }, []);

  const removePendingPayment = useCallback((paymentId: number) => {
    setPayments((prev) => ({
      ...prev,
      pending: prev.pending.filter(
        (payment) => payment.paymentId !== paymentId,
      ),
    }));
  }, []);

  useEffect(() => {
    if (!socket) return;

    const handlePaymentUpdate = async (data: {
      status: string;
      userId: string;
      stripeCustomerId?: string;
    }) => {
      const { status, userId, stripeCustomerId } = data;

      switch (status) {
        case 'customer.updated':
          if (pendingUpdateRef.current) {
            await refreshStripeCustomer();
            updateSuccessCallbackRef.current?.();
            resetCallbacks();
          }
          break;
        case 'setup_intent.succeeded':
          if (stripeCustomerId) {
            await refreshStripeCustomer();
          }
          if (pendingCommuteIdRef.current) {
            console.log(
              'Payment success for commute:',
              pendingCommuteIdRef.current,
            );
            pendingCommuteIdRef.current = null;
            await Promise.all([
              getPayments(userId, PaymentType.PAYER),
              getPayments(userId, PaymentType.PENDING),
            ]);
            paymentSuccessCallbackRef.current?.();
            resetCallbacks();
          } else if (updateSuccessCallbackRef.current) {
            updateSuccessCallbackRef.current();
            resetCallbacks();
          }
          break;
        case 'payment_intent.payment_failed':
        case 'setup_intent.setup_failed':
        case 'payment_intent.canceled':
          paymentFailureCallbackRef.current?.();
          resetCallbacks();
          break;
        default:
          break;
      }
    };

    socket.on('paymentStatus', handlePaymentUpdate);
    return () => {
      socket.off('paymentStatus', handlePaymentUpdate);
    };
  }, [socket, getPayments, refreshStripeCustomer, resetCallbacks]);

  const initiatePayment = useCallback(
    (commuteId: number, onSuccess: () => void, onFailure: () => void) => {
      pendingCommuteIdRef.current = commuteId;
      paymentSuccessCallbackRef.current = onSuccess;
      paymentFailureCallbackRef.current = onFailure;
    },
    [],
  );

  const joinPayment = useCallback(
    (userId: string) => {
      socket?.emit('joinPayment', { userId });
    },
    [socket],
  );

  const value = useMemo(
    () => ({
      payments,
      getPayments,
      addPendingPayment,
      initiatePayment,
      joinPayment,
      removePendingPayment,
      initiatePaymentUpdate,
    }),
    [
      payments,
      getPayments,
      addPendingPayment,
      initiatePayment,
      joinPayment,
      removePendingPayment,
      initiatePaymentUpdate,
    ],
  );

  return (
    <PaymentContext.Provider value={value}>{children}</PaymentContext.Provider>
  );
};

export const usePayment = () => {
  const context = useContext(PaymentContext);
  if (!context) {
    throw new Error('usePayment must be used within a PaymentProvider');
  }
  return context;
};
