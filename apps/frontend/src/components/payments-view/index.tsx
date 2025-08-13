'use client';

import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@components/common/tabs';
import WithSpinner from '@components/common/with-spinner';
import { PendingPaymentsTable } from '@components/pending-payments-table';
import Notifications from '@lib/constants/messages';
import { useAuth } from '@lib/context/auth-context';
import { usePayment } from '@lib/context/payment-context';
import { useToast } from '@lib/context/toast-context';
import { PaymentType } from '@lib/types/payment';
import { ToastType } from '@lib/types/toast';
import { useCallback, useEffect, useState } from 'react';
import PaymentsTable from '../payments-table';

export default function PaymentsView() {
  const { getPayments, payments } = usePayment();
  const { getUser } = useAuth();
  const { addToast } = useToast();
  const [loading, setLoading] = useState(true);

  const loadPayments = useCallback(async () => {
    setLoading(true);
    try {
      const userData = await getUser();
      if (!userData?.user) {
        addToast(Notifications.PROFILE.FETCH_ERROR, ToastType.ERROR);
        return;
      }
      const userId = userData.user.userId;
      await Promise.all([
        getPayments(userId, PaymentType.PAYER),
        getPayments(userId, PaymentType.PAYEE),
        getPayments(userId, PaymentType.PENDING),
      ]);
    } catch (error) {
      console.error('Error loading payments:', error);
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    loadPayments();
  }, [loadPayments]);

  return (
    <WithSpinner isLoading={loading}>
      <Tabs defaultValue="pending">
        <TabsList className="mb-4 flex w-full flex-row space-x-6 overflow-x-auto whitespace-nowrap">
          <TabsTrigger
            id="tab-pending"
            value="pending"
            className="w-auto text-center sm:w-1/2"
          >
            Pending Payments
          </TabsTrigger>
          <TabsTrigger
            id="tab-made"
            value="made"
            className="w-auto text-center sm:w-1/2"
          >
            Payments Made
          </TabsTrigger>
          <TabsTrigger
            id="tab-received"
            value="received"
            className="w-auto text-center sm:w-1/2"
          >
            Payments Received
          </TabsTrigger>
        </TabsList>

        <TabsContent value="pending">
          <PendingPaymentsTable payments={payments.pending} />
        </TabsContent>
        <TabsContent value="made">
          <PaymentsTable payments={payments.payer} type={PaymentType.PAYER} />
        </TabsContent>
        <TabsContent value="received">
          <PaymentsTable payments={payments.payee} type={PaymentType.PAYEE} />
        </TabsContent>
      </Tabs>
    </WithSpinner>
  );
}
