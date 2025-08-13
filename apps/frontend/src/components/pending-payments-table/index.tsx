'use client';

import { Button } from '@components/common/button';
import { Card } from '@components/common/card';
import PaymentProcessingModal from '@components/modal/payment-processing';
import Notifications from '@lib/constants/messages';
import { usePayment } from '@lib/context/payment-context';
import { useStripe } from '@lib/context/stripe-context';
import { useToast } from '@lib/context/toast-context';
import { PaymentType, PendingPayment } from '@lib/types/payment';
import { ToastType } from '@lib/types/toast';
import { formatReadableDate, toTitleCase } from '@lib/utils';
import { Calendar, Loader2, MapPin, User } from 'lucide-react';
import { useCallback, useState } from 'react';

interface PendingPaymentsTableProps {
  payments: PendingPayment[];
}

export function PendingPaymentsTable({ payments }: PendingPaymentsTableProps) {
  const { chargeCustomer } = useStripe();
  const { addToast } = useToast();
  const { removePendingPayment, getPayments } = usePayment();
  const [processingPaymentId, setProcessingPaymentId] = useState<number | null>(
    null,
  );
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const handlePayment = useCallback(
    async (payment: PendingPayment) => {
      setProcessingPaymentId(payment.paymentId);
      setIsLoading(true);
      try {
        const result = await chargeCustomer({
          customerId: payment.stripeCustomerId,
          commuteId: payment.commuteId,
          userId: payment.userId,
          amount: payment.amount,
          currency: 'gbp',
          paymentMethodId: payment.stripePaymentMethodId,
        });

        if (result.success) {
          removePendingPayment(payment.paymentId);
          setTimeout(async () => {
            await getPayments(payment.userId, PaymentType.PAYER);
          }, 1000);
          addToast(
            Notifications.PAYMENT.PAYMENT_SUCCESS(payment.amount),
            ToastType.SUCCESS,
          );
        } else {
          addToast(
            Notifications.PAYMENT.PAYMENT_FAILED(payment.amount),
            ToastType.ERROR,
          );
        }
      } catch (err) {
        console.error('Failed to charge customer', err);
      } finally {
        setProcessingPaymentId(null);
        setIsLoading(false);
      }
    },
    [chargeCustomer, removePendingPayment, addToast, getPayments],
  );

  if (payments.length === 0) {
    return (
      <div className="text-muted-foreground py-6 text-center">
        No pending payments
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <PaymentProcessingModal isProcessing={isLoading} />
      {payments.map((payment) => (
        <Card key={payment.paymentId} className="p-6">
          <div className="grid gap-6 md:grid-cols-[1fr,auto]">
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-sm">
                <MapPin className="text-muted-foreground size-4" />
                <span>{toTitleCase(payment.startLocation)}</span>
                <span>→</span>
                <span>{payment.universityName}</span>
              </div>
              <div className="grid gap-2 text-sm md:grid-cols-2">
                <div className="flex items-center gap-2">
                  <Calendar className="text-muted-foreground size-4" />
                  <span>{formatReadableDate(payment.departureDateTime)}</span>
                </div>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <User className="text-muted-foreground size-4" />
                <span>
                  {payment.firstName} {payment.lastName}
                </span>
              </div>
            </div>
            <div className="flex flex-col items-end justify-between gap-4">
              <div className="text-right">
                <div className="text-2xl font-bold">
                  £{payment.amount.toFixed(2)}
                </div>
                <div className="text-muted-foreground text-sm">
                  {payment.paymentStatus.toLowerCase() === PaymentType.PENDING
                    ? 'Awaiting Payment'
                    : payment.paymentStatus}
                </div>
              </div>
              <Button
                className="bg-green-600 hover:bg-green-700"
                onClick={() => handlePayment(payment)}
                disabled={processingPaymentId !== null}
                aria-busy={processingPaymentId === payment.paymentId}
              >
                {processingPaymentId === payment.paymentId ? (
                  <>
                    <Loader2 className="mr-2 size-4 animate-spin" />
                    Processing...
                  </>
                ) : (
                  'Pay Now'
                )}
              </Button>
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
}
