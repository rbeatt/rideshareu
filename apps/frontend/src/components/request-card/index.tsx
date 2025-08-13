import { Badge } from '@components/common/badge';
import { Button } from '@components/common/button';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@components/common/card';
import ModeIcon from '@components/common/mode-icon';
import Notifications from '@lib/constants/messages';
import { useJoinRequest } from '@lib/context/join-request-context';
import { useToast } from '@lib/context/toast-context';
import {
  JoinRequest,
  JoinRequestStatus,
  JoinRequestType,
} from '@lib/types/join-request';
import { ToastType } from '@lib/types/toast';
import {
  formatReadableDate,
  getBadgeClassesForJoinRequestStatus,
  toTitleCase,
} from '@lib/utils';
import { Clock, MapPin } from 'lucide-react';
import React from 'react';

const RequestCard: React.FC<{
  request: JoinRequest;
  requestType: JoinRequestType;
}> = ({ request, requestType }) => {
  const { changeRequestStatus } = useJoinRequest();
  const { addToast } = useToast();

  const handleChangeRequestStatus = async (status: JoinRequestStatus) => {
    try {
      const result = await changeRequestStatus(
        request.requestId,
        status,
        requestType,
      );

      if (!result.success) {
        console.error(
          `RequestCard: Failed to update status: ${result.message}`,
        );
        addToast(
          Notifications.JOIN_REQUEST.CHANGE_STATUS_ERROR,
          ToastType.ERROR,
        );
        return;
      }

      addToast(
        Notifications.JOIN_REQUEST.CHANGE_STATUS_SUCCESS(status),
        ToastType.SUCCESS,
      );
    } catch (error) {
      console.error(`RequestCard: Error updating status:`, error);
      addToast(Notifications.JOIN_REQUEST.CHANGE_STATUS_ERROR, ToastType.ERROR);
    }
  };

  const userProfiles =
    requestType === JoinRequestType.ORGANISER
      ? request.userProfiles
      : request.commutes?.userProfiles;

  const renderButtons = () => {
    if (
      requestType === JoinRequestType.ORGANISER &&
      request.requestStatus === JoinRequestStatus.PENDING
    ) {
      return (
        <>
          <Button
            onClick={() =>
              handleChangeRequestStatus(JoinRequestStatus.APPROVED)
            }
          >
            Approve
          </Button>
          <Button
            variant="destructive"
            onClick={() =>
              handleChangeRequestStatus(JoinRequestStatus.REJECTED)
            }
          >
            Reject
          </Button>
        </>
      );
    } else if (
      requestType === JoinRequestType.PARTICIPANT &&
      request.requestStatus === JoinRequestStatus.PENDING
    ) {
      return (
        <Button
          variant="destructive"
          onClick={() => handleChangeRequestStatus(JoinRequestStatus.CANCELLED)}
        >
          Cancel
        </Button>
      );
    }
    return null;
  };

  return (
    <Card key={request.requestId} className="relative w-full">
      <CardHeader className="mb-4 pb-0">
        <div className="flex w-full items-center justify-between">
          <div className="flex items-center space-x-2">
            <CardTitle>
              {toTitleCase(userProfiles?.firstName || '')}{' '}
              {toTitleCase(userProfiles?.lastName || '')}
            </CardTitle>
          </div>
          <Badge
            variant="secondary"
            className={getBadgeClassesForJoinRequestStatus(
              request.requestStatus,
            )}
          >
            {request.requestStatus}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="pb-16">
        <div className="mt-2 space-y-2 text-gray-700">
          <p className="flex items-center">
            <MapPin className="text-muted-foreground mr-2 size-5" />
            {toTitleCase(request.commutes?.startLocations?.locationName || '')}
            {' → '}
            {request.commutes?.universities?.universityName}
          </p>

          <p className="flex items-center">
            <Clock className="text-muted-foreground mr-2 size-5" />
            {formatReadableDate(request.commutes?.departureDateTime || '')}
          </p>

          <p className="flex items-center">
            <span className="text-muted-foreground">
              <ModeIcon mode={request.commutes?.transportMode || ''} />
            </span>
            <span className="ml-2 capitalize">
              {request.commutes?.transportMode}
            </span>
          </p>
        </div>
      </CardContent>

      {renderButtons() && (
        <div className="absolute bottom-4 right-4 flex space-x-2">
          {renderButtons()}
        </div>
      )}
    </Card>
  );
};

export default RequestCard;
