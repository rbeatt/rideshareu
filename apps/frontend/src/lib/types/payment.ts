export type Payment = {
  paymentId: number;
  createdAt: string;
  commuteId: number;
  amount: number;
  paymentStatus: string;
  startLocation: string;
  universityName: string;
  firstName: string;
  lastName: string;
};

export type PendingPayment = {
  paymentId: number;
  commuteId: number;
  stripeCustomerId: string;
  stripePaymentMethodId: string;
  userId: string;
  amount: number;
  paymentStatus: string;
  firstName: string;
  lastName: string;
  startLocation: string;
  universityName: string;
  departureDateTime: string;
};

export enum PaymentType {
  PAYER = 'payer',
  PAYEE = 'payee',
  PENDING = 'pending',
}
