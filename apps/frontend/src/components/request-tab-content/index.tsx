import RequestCard from '@components/request-card';
import { JoinRequest, JoinRequestType } from '@lib/types/join-request';
import React from 'react';

const TabContent: React.FC<{
  requests: JoinRequest[];
  requestType: JoinRequestType;
}> = ({ requests, requestType }) => {
  return (
    <div className="grid gap-4 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
      {requests.map((request) => (
        <RequestCard
          key={request.requestId}
          request={request}
          requestType={requestType}
        />
      ))}
    </div>
  );
};

export default TabContent;
