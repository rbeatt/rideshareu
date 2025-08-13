'use client';

import { Avatar, AvatarFallback, AvatarImage } from '@components/common/avatar';
import { Button } from '@components/common/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@components/common/card';
import { Dialog, DialogContent, DialogTitle } from '@components/common/dialog';
import ModeIcon from '@components/common/mode-icon';
import EmailCommuteDetails from '@components/emails/commute-details';
import EmailTemplate from '@components/emails/template';
import Notifications from '@lib/constants/messages';
import { useEmail } from '@lib/context/email-context';
import { useToast } from '@lib/context/toast-context';
import { CommuteDetails } from '@lib/types/commute-combined';
import { JoinRequestStatus } from '@lib/types/join-request';
import { ToastType } from '@lib/types/toast';
import { getJoinButtonProps, toTitleCase } from '@lib/utils';
import { VisuallyHidden } from '@radix-ui/react-visually-hidden';
import { Calendar, Clock, Loader2, PoundSterling, Users } from 'lucide-react';
import { useRouter } from 'next/navigation';
import ReactDOMServer from 'react-dom/server';

interface SelectedCommuteModalProps {
  commute: CommuteDetails;
  isOwner: boolean;
  isLoading?: boolean;
  joinedCommute?: boolean;
  onClose: () => void;
  handleJoinRequest?(commuteId: number): Promise<void>;
  getCommuteJoinStatus?: (commuteId: number) => {
    joined: boolean;
    status: JoinRequestStatus | null;
  };
}

const SelectedCommuteModal = ({
  commute,
  isOwner = false,
  isLoading = false,
  joinedCommute = false,
  onClose,
  getCommuteJoinStatus,
  handleJoinRequest,
}: SelectedCommuteModalProps) => {
  const router = useRouter();
  const { sendEmail } = useEmail();
  const { addToast } = useToast();
  const { joined, status } = getCommuteJoinStatus
    ? getCommuteJoinStatus(commute.commuteId)
    : { joined: false, status: null };
  const {
    label,
    variant: joinVariant,
    disabled,
  } = getJoinButtonProps(joined, status, isOwner);

  const handleButtonClick = async () => {
    if (handleJoinRequest) {
      if (!isOwner) {
        await handleJoinRequest(commute.commuteId);
      } else if (isOwner) {
        router.push('/manage-join-requests');
      }
    }
  };

  const fetchImageAsBase64 = async (imageUrl: string): Promise<string> => {
    const response = await fetch(imageUrl);
    const blob = await response.blob();

    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  };

  const handleShareWithEmergencyContact = async (
    commute: CommuteDetails,
    avatar: string,
  ) => {
    if (
      !commute.userProfile ||
      !commute.userProfile.emergencyLastName ||
      !commute.userProfile.emergencyFirstName ||
      !commute.userProfile.emergencyEmail
    ) {
      addToast(Notifications.EMERGENCY_CONTACTS.ERROR, ToastType.ERROR);
      return;
    }
    const base64Avatar = await fetchImageAsBase64(avatar);

    const htmlContent = ReactDOMServer.renderToStaticMarkup(
      <EmailTemplate title={'Commute Details from Emergency Contact'}>
        <EmailCommuteDetails
          commute={commute}
          user={commute.userProfile}
          avatar={base64Avatar}
        ></EmailCommuteDetails>
      </EmailTemplate>,
    );

    const response = await sendEmail(
      htmlContent,
      commute.userProfile.emergencyEmail,
      'Commute Details',
    );
    if (response.message == 'Email sent successfully') {
      addToast(Notifications.EMAIL.SEND_SUCCESS, ToastType.SUCCESS);
    } else {
      addToast(Notifications.EMAIL.SEND_FAILURE, ToastType.ERROR);
    }
  };

  return (
    <Dialog open={true} onOpenChange={() => onClose()}>
      <DialogContent className="sm:max-w-2xl">
        <VisuallyHidden>
          <DialogTitle>Commute Details</DialogTitle>
        </VisuallyHidden>
        <Card className="m-2 border-0 p-0 shadow-none">
          <CardHeader className="p-0">
            <div className="flex items-center justify-between">
              <Avatar>
                {commute.userProfile.avatar && (
                  <AvatarImage
                    src={commute.userProfile.avatar}
                    alt="Profile avatar"
                    className="object-cover"
                  />
                )}
                <AvatarFallback>
                  {(
                    commute.userProfile.firstName[0] +
                    commute.userProfile.lastName[0]
                  ).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="flex items-center gap-2">
                <div className="bg-secondary text-secondary-foreground flex items-center gap-1 rounded-full px-2 py-1 text-sm font-medium">
                  <ModeIcon mode={commute.transportMode} />
                  {commute.transportMode}
                </div>
              </div>
            </div>

            <CardTitle className="mt-2">
              From {toTitleCase(commute.startLocation.locationName)} to{' '}
              {commute.universities.universityName}
            </CardTitle>
            <CardDescription>
              Posted by {commute.userProfile.firstName}{' '}
              {commute.userProfile.lastName}
            </CardDescription>
            <CardDescription>{commute.description}</CardDescription>
          </CardHeader>
          <CardContent className="flex-grow p-0">
            <div className="mb-2 flex items-center gap-2">
              <Calendar className="text-muted-foreground size-5" />
              <span>
                {new Date(commute.departureDateTime).toLocaleDateString()}
              </span>
            </div>
            <div className="mb-2 flex items-center gap-2">
              <Clock className="text-muted-foreground size-5" />
              <span>
                {new Date(commute.departureDateTime)
                  .toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                    hour12: true,
                  })
                  .replace('am', 'AM')
                  .replace('pm', 'PM')}
              </span>
            </div>
            <div className="mb-2 flex items-center gap-2">
              <Users className="text-muted-foreground size-5" />
              <span>
                {commute.availableSeats}{' '}
                {commute.availableSeats === 1 ? 'seat' : 'seats'} available
              </span>
            </div>
            <div className="mb-2 flex items-center gap-2">
              <PoundSterling className="text-muted-foreground size-5" />
              <span>
                {Number(commute.cost?.costPerPerson ?? 0) === 0
                  ? 'Free'
                  : `£${Number(commute.cost?.costPerPerson ?? 0).toFixed(2)} Per Person`}
              </span>
            </div>
          </CardContent>
          <CardFooter className="flex flex-col gap-3 p-0">
            <Button
              className="flex w-full items-center justify-center"
              variant={joinVariant}
              disabled={disabled || isLoading}
              onClick={handleButtonClick}
              aria-busy={isLoading}
            >
              {isLoading && (
                <Loader2
                  className="mr-2 size-4 animate-spin"
                  aria-hidden="true"
                />
              )}
              {isLoading ? 'Joining...' : label}
            </Button>
            {joinedCommute && (
              <Button
                className="flex w-full items-center justify-center"
                variant="outline"
                onClick={() =>
                  handleShareWithEmergencyContact(
                    commute,
                    commute.userProfile.avatar ?? '',
                  )
                }
              >
                Share with emergency contact
              </Button>
            )}
          </CardFooter>
        </Card>
      </DialogContent>
    </Dialog>
  );
};

SelectedCommuteModal.displayName = 'SelectedCommuteModal';

export default SelectedCommuteModal;
