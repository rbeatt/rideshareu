export const GET_PAYMENTS_SCHEMA = {
  paymentId: 'payment_id',
  amount: 'amount',
  commuteId: 'commute_id',
  createdAt: 'created_at',
  firstName: 'counterparty.first_name',
  lastName: 'counterparty.last_name',
  paymentStatus: 'payment_status',
  startLocation: 'start_location',
  universityName: 'university',
};

export const GET_PENDING_PAYMENTS_SCHEMA = {
  paymentId: 'payment_id',
  commuteId: 'commute_id',
  userId: 'user_id',
  stripeCustomerId: 'stripe_customer_id',
  stripePaymentMethodId: 'stripe_payment_method_id',
  amount: 'amount',
  paymentStatus: 'payment_status',
  firstName: 'counterparty.first_name',
  lastName: 'counterparty.last_name',
  startLocation: 'start_location',
  universityName: 'university',
  departureDateTime: 'departure_date_time',
};
