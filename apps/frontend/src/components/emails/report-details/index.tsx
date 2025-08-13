import { CommuteDetails } from '@lib/types/commute-combined';
import { UserProfile } from '@lib/types/user-profile';
import { toTitleCase } from '@lib/utils';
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

interface EmailReportCommuteDetailsProps {
  commute: CommuteDetails;
  user: UserProfile;
  reportMessage: string;
}

const EmailReportCommuteDetails: React.FC<EmailReportCommuteDetailsProps> = ({
  commute,
  user,
  reportMessage,
}) => {
  const formattedDate = formatDate(commute.departureDateTime);
  const formattedTime = formatTime(commute.departureDateTime);
  const formattedStartLocation = toTitleCase(
    commute.startLocation.locationName,
  );

  return (
    <div style={{ padding: '20px', fontSize: '16px', color: '#333' }}>
      <h2 className="mb-4 text-2xl font-bold">
        Report for Commute ID {commute.commuteId}
      </h2>
      <p className="mb-4 text-gray-600">
        {user?.firstName} {user?.lastName}, has described the issue below.
      </p>

      <div
        style={{
          border: '1px solid #d1d5db',
          padding: '20px',
          borderRadius: '8px',
          marginBottom: '20px',
        }}
      >
        <div style={{ marginBottom: '10px' }}>
          <strong>Commute Details:</strong>
        </div>
        <div>
          <strong>From:</strong> {formattedStartLocation} <strong>To:</strong>{' '}
          {commute.universities.universityName}
        </div>
        <div>
          <strong>Date:</strong> {formattedDate}
        </div>
        <div>
          <strong>Time:</strong> {formattedTime}
        </div>
        <div>
          <strong>Seats Available:</strong> {commute.availableSeats}
        </div>
        <div>
          <strong>Cost:</strong> £{commute?.cost?.costPerPerson} Per Person
        </div>
        <div>
          <strong>Transportation Mode:</strong> {commute.transportMode}
        </div>
      </div>

      <div style={{ marginTop: '20px' }}>
        <h3 className="text-lg font-semibold">User Report:</h3>
        <p>{reportMessage || 'No message provided'}</p>
      </div>
    </div>
  );
};

export default EmailReportCommuteDetails;
