import {
  BikeImage,
  CalendarImage,
  CarImage,
  ClockImage,
  PoundsImage,
  UsersImage,
  WalkingImage,
} from '@components/emails/svg';
import { CommuteDetails } from '@lib/types/commute-combined';
import { CommuteType } from '@lib/types/commute-type';
import { UserProfile } from '@lib/types/user-profile';
import { toTitleCase } from '@lib/utils';
import { Heading, Img, Section, Text } from '@react-email/components';
import React from 'react';

const formatDate = (date: string) => {
  const parsedDate = new Date(date);
  if (isNaN(parsedDate.getTime())) return 'Invalid Date';

  return parsedDate.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};

const formatTime = (date: string) => {
  return new Date(date).toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
};

interface EmailCommuteDetailsProps {
  commute: CommuteDetails;
  user: UserProfile;
  avatar: string;
}

const EmailCommuteDetails: React.FC<EmailCommuteDetailsProps> = ({
  commute,
  user,
  avatar,
}) => {
  const formattedDate = formatDate(commute.departureDateTime);
  const formattedTime = formatTime(commute.departureDateTime);
  const formattedStartLocation = toTitleCase(
    commute.startLocation.locationName,
  );

  return (
    <>
      <Section className="p-6">
        <Text className="mb-4 text-lg">
          Dear {user.emergencyFirstName} {user.emergencyLastName},
        </Text>
        <Text className="mb-6 text-gray-600">
          {user.firstName} {user.lastName} has shared their commute details with
          you.
        </Text>
      </Section>

      <Section
        style={{
          marginBottom: '40px',
          border: '1px solid #D1D5DB',
          backgroundColor: '#FFFFFF',
          padding: '24px',
          borderRadius: '8px',
          boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
          width: '75%',
          margin: '0 auto',
        }}
      >
        <div className="mb-4 flex items-center justify-between">
          {avatar !== '' ? (
            <Img
              src={avatar}
              className="size-12 rounded-full object-cover"
              alt="Profile Avatar"
            />
          ) : (
            <Text className="flex size-12 items-center justify-center rounded-full bg-[#00c16a] font-bold text-white">
              {commute.userProfile.firstName[0]}
              {commute.userProfile.lastName[0]}
            </Text>
          )}
          <Text className="flex items-center gap-2 rounded-full bg-[#e6f7ef] px-3 py-1.5 text-sm font-medium text-black">
            {commute.transportMode == CommuteType.CAR ||
            commute.transportMode == CommuteType.PUBLIC_TRANSPORT ? (
              <CarImage />
            ) : commute.transportMode == CommuteType.CYCLING ? (
              <BikeImage />
            ) : commute.transportMode == CommuteType.WALKING ? (
              <WalkingImage />
            ) : null}
            <span className="ml-2">{commute.transportMode}</span>
          </Text>
        </div>

        <Heading as="h3" className="mb-2 text-2xl font-bold">
          From {formattedStartLocation} to {commute.universities.universityName}
        </Heading>
        <Text className="mb-6 text-gray-500">
          Posted by {commute.userProfile.firstName}{' '}
          {commute.userProfile.lastName}
        </Text>

        <div className="space-y-4">
          <Text className="flex items-center gap-2">
            <CalendarImage />
            <span className="ml-2">
              <strong>Date:</strong> {formattedDate}
            </span>
          </Text>
          <Text className="flex items-center gap-2">
            <ClockImage />
            <span className="ml-2">
              <strong>Time:</strong> {formattedTime}
            </span>
          </Text>
          <Text className="flex items-center gap-2">
            <UsersImage />
            <span className="ml-2">
              <strong>Seats Available:</strong> {commute.availableSeats}
            </span>
          </Text>
          <Text className="flex items-center gap-2">
            <PoundsImage />
            <span className="ml-2">
              <strong>Cost:</strong> £{commute.cost?.costPerPerson} Per Person
            </span>
          </Text>
        </div>
      </Section>
    </>
  );
};

export default EmailCommuteDetails;
