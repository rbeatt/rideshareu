'use client';

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@components/common/card';
import PaymentsView from '@components/payments-view';
import withAuth from '@components/protected-route';

function ManagePayments() {
  return (
    <div className="container mx-auto max-w-7xl p-4 sm:p-6 lg:p-8">
      <Card>
        <CardHeader>
          <CardTitle>Manage Payments</CardTitle>
        </CardHeader>
        <CardContent>
          <PaymentsView />
        </CardContent>
      </Card>
    </div>
  );
}

export default withAuth(ManagePayments);
