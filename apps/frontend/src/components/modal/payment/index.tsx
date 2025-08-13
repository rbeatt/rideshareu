'use client';

import { Button } from '@components/common/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardTitle,
} from '@components/common/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@components/common/dialog';
import { Separator } from '@components/common/separator';
import Notifications from '@lib/constants/messages';
import { usePayment } from '@lib/context/payment-context';
import { useStripe } from '@lib/context/stripe-context';
import { useToast } from '@lib/context/toast-context';
import { PaymentModalProps } from '@lib/types/payment-modal';
import { ToastType } from '@lib/types/toast';
import { Calendar, CreditCard, MapPin, Users } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';

export default function PaymentModal({
  userId,
  commuteId,
  isOpen,
  onCloseAction,
  onProceed,
  onSuccess,
  tripDetails,
  stripeCustomerId,
}: PaymentModalProps & { stripeCustomerId?: string; onSuccess: () => void }) {
  const [loading, setLoading] = useState(false);
  const { createSetupSession } = useStripe();
  const { addToast } = useToast();
  const { joinPayment } = usePayment();

  const isExistingCustomer = Boolean(stripeCustomerId);

  useEffect(() => {
    joinPayment(userId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleProceed = useCallback(async () => {
    setLoading(true);
    try {
      if (isExistingCustomer) {
        addToast(
          Notifications.PAYMENT.PAYMENT_METHOD_ON_FILE,
          ToastType.SUCCESS,
        );
        onSuccess();
        onCloseAction();
      } else {
        const origin = window.location.origin;
        const successUrl = `${origin}/payments/success`;
        const cancelUrl = `${origin}/payments/failed`;

        const result = await createSetupSession({
          userId,
          commuteId,
          stripeCustomerId,
          successUrl,
          cancelUrl,
        });

        if (result.success && result.checkoutUrl) {
          addToast(Notifications.PAYMENT.SETUP_REDIRECT, ToastType.SUCCESS);
          onProceed?.();
          window.open(result.checkoutUrl, '_blank');
        } else {
          console.error('Error creating setup session:', result.message);
          addToast(
            Notifications.PAYMENT.SETUP_INITIATION_FAILED,
            ToastType.ERROR,
          );
        }
      }
    } catch (err) {
      console.error('Error proceeding to payment:', err);
      addToast(Notifications.PAYMENT.SETUP_INITIATION_FAILED, ToastType.ERROR);
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <Dialog open={isOpen} onOpenChange={onCloseAction}>
      <DialogContent className="p-4 sm:p-6">
        <DialogHeader>
          <DialogTitle>Request to Join Ride</DialogTitle>
          <DialogDescription>
            Review your trip details and confirm your request.
          </DialogDescription>
        </DialogHeader>

        <Card className="border-muted-foreground/20">
          <CardContent className="grid gap-2.5">
            <div className="flex items-center gap-2 text-sm">
              <MapPin className="size-4" />
              <span>{tripDetails.from}</span>
              <span>→</span>
              <span>{tripDetails.to}</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <Calendar className="text-muted-foreground size-4" />
              <span>{tripDetails.date}</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <Users className="text-muted-foreground size-4" />
              <span>
                {tripDetails.seats} {tripDetails.seats === 1 ? 'seat' : 'seats'}
              </span>
            </div>
            <div className="-mx-6 my-2 px-0">
              <Separator className="w-full" />
            </div>
            <div className="flex items-start justify-between">
              <div>
                <CardDescription>Estimated Total</CardDescription>
                <div className="text-muted-foreground text-xs">
                  Final amount calculated after ride completion.
                </div>
              </div>
              <div className="flex h-full items-center">
                <CardTitle>~£{tripDetails.price}</CardTitle>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="py-4">
          <div className="flex items-center justify-between rounded-lg border p-4">
            <div className="flex items-center space-x-2">
              <CreditCard className="text-muted-foreground size-6" />
              <div>
                <p className="text-sm font-medium">Payment Method</p>
                <p className="text-muted-foreground text-xs">
                  Secure payment via Stripe.
                </p>
              </div>
            </div>
          </div>
        </div>

        <DialogFooter className="flex w-full flex-col-reverse sm:flex-row sm:justify-between sm:space-x-0">
          <Button
            variant="outline"
            onClick={onCloseAction}
            className="mt-3 sm:mt-0"
          >
            Cancel
          </Button>
          <Button
            onClick={handleProceed}
            disabled={loading}
            className="w-full sm:w-auto"
          >
            {loading
              ? 'Processing...'
              : isExistingCustomer
                ? 'Confirm Join (Charged Later)'
                : 'Proceed to Payment'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
