import { UserProfile } from '@lib/types/user-profile';
import { Section, Text } from '@react-email/components';
import React from 'react';

interface EmailPaymentMethodDetailsProps {
  user: UserProfile;
}

const EmailPaymentMethodDetails: React.FC<EmailPaymentMethodDetailsProps> = ({
  user,
}) => {
  return (
    <>
      <Section className="p-6">
        <Text className="mb-4 text-lg">
          Dear {user.firstName} {user.lastName},
        </Text>
        <Text className="mb-6 text-gray-600">
          Your payment method has been successfully saved. This new payment
          method will be used for all future transactions on RideShareU.
        </Text>
        <Text className="mb-6 text-gray-600">
          If this change was not authorised by you, please contact our support
          team immediately to secure your account.
        </Text>
        <Text className="mb-6 text-gray-600">
          Thank you for keeping your payment information up to date.
        </Text>
      </Section>
    </>
  );
};

export default EmailPaymentMethodDetails;
