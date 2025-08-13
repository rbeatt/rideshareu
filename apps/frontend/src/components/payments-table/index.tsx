'use client';

import { Badge } from '@components/common/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@components/common/table';
import { Payment, PaymentType } from '@lib/types/payment';
import { getBadgeClassesForPaymentStatus, toTitleCase } from '@lib/utils';

export interface PaymentsTableProps {
  payments?: Payment[];
  type: PaymentType;
}

export default function PaymentsTable({ payments, type }: PaymentsTableProps) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead id="th-date">Date</TableHead>
          <TableHead id="th-amount">Amount</TableHead>
          <TableHead
            id={type === PaymentType.PAYER ? 'th-recipient' : 'th-payer'}
          >
            {type === PaymentType.PAYER ? 'Recipient' : 'Payer'}
          </TableHead>
          <TableHead id="th-ride">Ride</TableHead>
          <TableHead id="th-status">Status</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {payments?.map((payment) => (
          <TableRow key={payment.paymentId}>
            <TableCell>
              {new Date(payment.createdAt).toLocaleDateString()}
            </TableCell>
            <TableCell>£{(payment.amount / 100).toFixed(2)}</TableCell>
            <TableCell>{payment.firstName + ' ' + payment.lastName}</TableCell>
            <TableCell>
              {toTitleCase(payment?.startLocation || '') +
                ' to ' +
                payment.universityName}
            </TableCell>
            <TableCell>
              <Badge
                variant="secondary"
                className={getBadgeClassesForPaymentStatus(
                  payment.paymentStatus,
                )}
              >
                {toTitleCase(payment?.paymentStatus || '')}
              </Badge>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
