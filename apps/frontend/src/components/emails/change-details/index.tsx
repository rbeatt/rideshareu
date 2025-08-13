import { UserProfile } from '@lib/types/user-profile';
import { Section, Text } from '@react-email/components';
import React from 'react';

interface EmailCommuteDetailsProps {
  user: UserProfile;
  updatedItem: string;
}

const EmailChangeDetails: React.FC<EmailCommuteDetailsProps> = ({
  updatedItem,
  user,
}) => {
  return (
    <>
      <Section className="p-6">
        <Text className="mb-4 text-lg">
          Dear {user.firstName} {user.lastName},
        </Text>
        <Text className="mb-6 text-gray-600">
          Your {updatedItem} has been updated successfully. You can now use your
          new {updatedItem.toLowerCase()} to access your account.
        </Text>
        <Text className="mb-6 text-gray-600">
          If this was not you please contact RideShareU Support immediately.
        </Text>
      </Section>
    </>
  );
};

export default EmailChangeDetails;
