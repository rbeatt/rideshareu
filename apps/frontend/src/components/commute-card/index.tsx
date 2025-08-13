'use client';
import { Avatar, AvatarFallback, AvatarImage } from '@components/common/avatar';
import { Badge } from '@components/common/badge';
import { Button } from '@components/common/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@components/common/card';
import ModeIcon from '@components/common/mode-icon';
import EmailCommuteDetails from '@components/emails/commute-details';
import EmailPaymentMethodDetails from '@components/emails/payment-method-details';
import EmailReportCommuteDetails from '@components/emails/report-details';
import EmailTemplate from '@components/emails/template';
import CancelCommuteModal from '@components/modal/cancel-commute';
import PaymentModal from '@components/modal/payment';
import PaymentProcessingModal from '@components/modal/payment-processing';
import RateCommuteModal from '@components/modal/rate-commute';
import ReportCommuteModal from '@components/modal/report-commute';
import { ShareCommuteModal } from '@components/modal/share-commute';
import UpdateCommuteModal from '@components/modal/update-commute';
import Notifications from '@lib/constants/messages';
import { useAuth } from '@lib/context/auth-context';
import { useEmail } from '@lib/context/email-context';
import { useMessagesContext } from '@lib/context/messages-context';
import { usePayment } from '@lib/context/payment-context';
import { useRating } from '@lib/context/rating-context';
import { useStripeCustomer } from '@lib/context/stripe-customer-context';
import { useToast } from '@lib/context/toast-context';
import { CommuteUpdate } from '@lib/types/commute';
import { CommuteDetails } from '@lib/types/commute-combined';
import { CommuteStatus } from '@lib/types/commute-status';
import { JoinRequestStatus } from '@lib/types/join-request';
import { ToastType } from '@lib/types/toast';
import { UserProfile } from '@lib/types/user-profile';
import {
  fetchImageAsBase64,
  formatReadableDate,
  getBadgeClassesForCommuteStatus,
  getJoinButtonProps,
  toTitleCase,
} from '@lib/utils';
import {
  Calendar,
  CalendarSync,
  Clock,
  Flag,
  Heart,
  Info,
  Loader2,
  PoundSterling,
  Star,
  Users,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import ReactDOMServer from 'react-dom/server';

export type CommuteCardProps = {
  commute: CommuteDetails;
  dashboard?: boolean;
  history?: boolean;
  update?: boolean;
  handleUpdateCommute?(
    commuteId: number,
    updateData: CommuteUpdate,
  ): Promise<void>;
  handleCancelCommute?(commuteId: number): Promise<void>;
  handleJoinRequest?(commuteId: number): Promise<void>;
  getCommuteJoinStatus?: (commuteId: number) => {
    joined: boolean;
    status: JoinRequestStatus | null;
  };
  handleCopyLink?(): Promise<void>;
  isLoading?: boolean;
  userId?: string;
  isOwner?: boolean;
  hasJoined?: boolean;
  joinedCommute?: boolean;
  userProfileData?: UserProfile;
  showFavouriteButton?: boolean;
  isFavourite?: boolean;
  onToggleFavourite?: (
    commuteId: number,
    currentlyFavourite: boolean,
  ) => Promise<void>;
};

const mapCommuteDetailsToUpdate = (
  commuteDetails: CommuteDetails,
): CommuteUpdate => ({
  commuteStatus: commuteDetails.commuteStatus,
  startLocationId: commuteDetails.startLocation.locationId,
  availableSeats: commuteDetails.availableSeats,
  maxSeats: commuteDetails.maxSeats,
  departureDateTime: commuteDetails.departureDateTime,
  description: commuteDetails.description,
  recurringDays: commuteDetails.recurringDays,
});

const CommuteCard = ({
  commute,
  dashboard = true,
  history = false,
  update = false,
  handleUpdateCommute,
  handleCancelCommute,
  handleJoinRequest,
  getCommuteJoinStatus,
  isLoading = false,
  userId,
  isOwner = false,
  joinedCommute = false,
  userProfileData,
  showFavouriteButton = false,
  isFavourite,
  onToggleFavourite,
}: CommuteCardProps) => {
  const { user, getUser } = useAuth();
  const { addToast } = useToast();
  const { sendEmail, sendEmailReport } = useEmail();
  const { createConversation } = useMessagesContext();
  const { initiatePayment, addPendingPayment } = usePayment();
  const { stripeCustomerId, refreshStripeCustomer } = useStripeCustomer();
  const { ratingExists } = useRating();
  const [isLoadingChat, setIsLoadingChat] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [showUpdateModal, setShowUpdateModal] = useState(false);
  const [showRateModal, setShowRatingModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentInProgress, setPaymentInProgress] = useState(false);
  const [hasRated, setHasRated] = useState(false);
  const router = useRouter();

  useEffect(() => {
    async function fetchUser() {
      if (!user || !user.email) {
        await getUser();
      }
    }
    fetchUser();
  }, []);

  useEffect(() => {
    if (history && userProfileData?.userId) {
      ratingExists(userProfileData.userId, commute.commuteId)
        .then(setHasRated)
        .catch((error) =>
          console.error('Error checking rating existence', error),
        );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [history, userId, commute.commuteId, ratingExists]);

  const confirmCancel = async (commuteId: number) => {
    if (handleCancelCommute) {
      await handleCancelCommute(commuteId);
    }
    setShowCancelModal(false);
  };

  const { joined, status } = getCommuteJoinStatus
    ? getCommuteJoinStatus(commute.commuteId)
    : { joined: false, status: null };

  const {
    label,
    variant: joinVariant,
    disabled,
  } = getJoinButtonProps(joined, status, isOwner);

  const handleButtonClick = async () => {
    if (isOwner) {
      router.push('/manage-join-requests');
      return;
    }

    const needsPayment = (commute.cost?.costPerPerson ?? 0) > 0;

    if (needsPayment) {
      refreshStripeCustomer();

      try {
        if (stripeCustomerId && userId) {
          await addPendingPayment(userId, commute.commuteId);
        }
        setShowPaymentModal(true);
        initiatePayment(
          commute.commuteId,
          handlePaymentSuccess,
          handlePaymentFailure,
        );
      } catch (error) {
        console.error('Payment initialisation failed', error);
        addToast(
          Notifications.PAYMENT.SETUP_INITIATION_FAILED,
          ToastType.ERROR,
        );
      }
    } else {
      if (handleJoinRequest) {
        await handleJoinRequest(commute.commuteId);
      }
    }
  };

  const closePaymentModal = () => {
    setShowPaymentModal(false);
  };

  const handlePaymentSuccess = async () => {
    setPaymentInProgress(false);

    if (!stripeCustomerId) {
      if (userProfileData && user?.email) {
        const htmlContent = ReactDOMServer.renderToStaticMarkup(
          <EmailTemplate title="Payment Method Saved">
            <EmailPaymentMethodDetails user={userProfileData} />
          </EmailTemplate>,
        );

        try {
          await sendEmail(
            htmlContent,
            user.email,
            'RideShareU Payment Method Saved',
          );
        } catch (error) {
          console.error('Error sending confirmation email:', error);
        }
      }
      addToast(Notifications.PAYMENT.SETUP_SUCCESS, ToastType.SUCCESS);
    }

    if (handleJoinRequest) {
      await handleJoinRequest(commute.commuteId);
    }
  };

  const handlePaymentFailure = async () => {
    closePaymentModal();
    addToast(Notifications.PAYMENT.SETUP_FAILED, ToastType.ERROR);
    setPaymentInProgress(false);
  };

  const handleMessageDriver = async () => {
    if (isOwner || !userId) {
      return;
    }

    setIsLoadingChat(true);

    const { commuteId, userProfile } = commute;
    const { userId: ownerId } = userProfile;

    const conversation = await createConversation(commuteId, userId, ownerId);
    router.push(`/messages?conversationId=${conversation.id}`);
  };

  const handleShareWithEmergencyContact = async (
    commute: CommuteDetails,
    avatar: string,
  ) => {
    if (
      !userProfileData ||
      !userProfileData.emergencyLastName ||
      !userProfileData.emergencyFirstName ||
      !userProfileData.emergencyEmail
    ) {
      addToast(Notifications.EMERGENCY_CONTACTS.ERROR, ToastType.ERROR);
      return;
    }
    const base64Avatar = await fetchImageAsBase64(avatar);

    const htmlContent = ReactDOMServer.renderToStaticMarkup(
      <EmailTemplate title={'Commute Details from Emergency Contact'}>
        <EmailCommuteDetails
          commute={commute}
          user={userProfileData}
          avatar={base64Avatar}
        ></EmailCommuteDetails>
      </EmailTemplate>,
    );

    const response = await sendEmail(
      htmlContent,
      userProfileData.emergencyEmail,
      'Commute Details',
    );
    console.log('Email response:', response);
    if (response.message == 'Email sent successfully') {
      addToast(Notifications.EMAIL.SEND_SUCCESS, ToastType.SUCCESS);
    } else {
      addToast(Notifications.EMAIL.SEND_FAILURE, ToastType.ERROR);
    }
  };

  const handleReportSubmit = async (reportMessage: string) => {
    console.log('Report Message:', reportMessage);
    if (!userProfileData) {
      addToast(Notifications.GENERAL.FETCH_ERROR, ToastType.ERROR);
      return;
    }
    const userResponse = await getUser();
    const userEmail = userResponse.user?.email || 'defaultEmail@example.com';
    console.log('User email:', userResponse.user?.email);
    try {
      const htmlContent = ReactDOMServer.renderToStaticMarkup(
        <EmailTemplate title={'Commute Report'}>
          <EmailReportCommuteDetails
            commute={commute}
            user={userProfileData}
            reportMessage={reportMessage}
          />
        </EmailTemplate>,
      );
      console.log('user data :', userProfileData);
      console.log('HTML :', htmlContent);
      const response = await sendEmailReport(
        htmlContent,
        userEmail,
        'Commute Report Details',
      );
      if (response.message === 'Email sent successfully') {
        addToast(Notifications.EMAIL.SEND_SUCCESS, ToastType.SUCCESS);
      } else {
        addToast(Notifications.EMAIL.SEND_FAILURE, ToastType.ERROR);
      }
    } catch (error) {
      console.error(error);
      addToast(Notifications.EMAIL.SEND_FAILURE, ToastType.ERROR);
    }
  };

  const handleToggleFavorite = async () => {
    if (onToggleFavourite && isFavourite !== undefined) {
      await onToggleFavourite(commute.commuteId, isFavourite);
    }
  };

  return (
    <Card key={commute.commuteId} className="relative flex flex-col">
      <CardHeader>
        <div className="relative flex w-full items-center justify-between">
          <div>
            {!update && (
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
            )}
          </div>

          <div className="relative flex items-center gap-4">
            <div className="bg-secondary text-secondary-foreground flex items-center gap-1 rounded-full px-2 py-1 text-sm font-medium">
              <ModeIcon mode={commute.transportMode} />
              {commute.transportMode}
            </div>

            {!update && !history && (
              <div className="relative flex items-center gap-2">
                <ShareCommuteModal commute={commute} />
                {showFavouriteButton && !isOwner && (
                  <button
                    onClick={handleToggleFavorite}
                    className="text-muted-foreground hover:text-primary cursor-pointer"
                    title={
                      isFavourite
                        ? 'Remove from favourites'
                        : 'Add to favourites'
                    }
                  >
                    <Heart
                      className={`size-5 ${isFavourite ? 'heart-favourite fill-red-500 text-red-500' : ''}`}
                    />
                  </button>
                )}
              </div>
            )}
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

      <CardContent className="grow">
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
          {!history && (
            <span>
              {commute.availableSeats}{' '}
              {commute.availableSeats === 1 ? 'seat' : 'seats'} available
            </span>
          )}
          {history && <span>{commute.availableSeats} seats</span>}
        </div>
        <div className="mb-2 flex items-center gap-2">
          <PoundSterling className="text-muted-foreground size-5" />
          <span>
            {Number(commute.cost?.costPerPerson ?? 0) === 0
              ? 'Free'
              : `£${Number(commute.cost?.costPerPerson ?? 0).toFixed(2)} Per Person`}
          </span>
        </div>
        {history && commute.commuteStatus && (
          <div className="mb-2 flex items-center gap-2">
            <Info className="text-muted-foreground size-5" />
            <Badge
              variant="secondary"
              className={getBadgeClassesForCommuteStatus(commute.commuteStatus)}
            >
              {commute.commuteStatus}
            </Badge>
          </div>
        )}
        {commute.recurringDays && commute.recurringDays.length > 0 && (
          <div className="mb-1 flex items-center gap-2">
            <CalendarSync className="text-muted-foreground size-5" />
            <div className="flex flex-wrap gap-2">
              {commute.recurringDays.map((day) => (
                <div
                  key={day}
                  className="bg-secondary text-secondary-foreground w-14 rounded-md px-3 py-1 text-center"
                >
                  {day}
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
      <CardFooter className="flex w-full flex-col gap-2">
        {dashboard && (
          <div className="flex w-full flex-col gap-2">
            <Button
              className="flex w-full items-center justify-center"
              variant={joinVariant}
              disabled={
                disabled || isLoading || paymentInProgress || showPaymentModal
              }
              onClick={handleButtonClick}
              aria-busy={isLoading || paymentInProgress || showPaymentModal}
            >
              {paymentInProgress || showPaymentModal ? (
                <>
                  <Loader2
                    className="mr-2 size-4 animate-spin"
                    aria-hidden="true"
                  />
                  Payment Processing...
                </>
              ) : isLoading ? (
                <>
                  <Loader2
                    className="mr-2 size-4 animate-spin"
                    aria-hidden="true"
                  />
                  Joining...
                </>
              ) : (
                label
              )}
            </Button>
            {!isOwner && status === JoinRequestStatus.APPROVED && (
              <>
                <Button
                  variant="outline"
                  aria-busy={isLoadingChat}
                  disabled={isLoadingChat}
                  onClick={handleMessageDriver}
                >
                  {isLoadingChat && (
                    <Loader2
                      className="mr-2 size-4 animate-spin"
                      aria-hidden="true"
                    />
                  )}
                  {!isLoadingChat && 'Message Driver'}
                </Button>
                <Button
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
              </>
            )}
          </div>
        )}
        {joinedCommute && (
          <div className="flex w-full flex-col gap-2">
            <Button
              variant="outline"
              aria-busy={isLoadingChat}
              disabled={isLoadingChat}
              onClick={handleMessageDriver}
            >
              {isLoadingChat && (
                <Loader2
                  className="mr-2 size-4 animate-spin"
                  aria-hidden="true"
                />
              )}
              {!isLoadingChat && 'Message Driver'}
            </Button>
            <Button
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
          </div>
        )}
        {history && commute.commuteStatus === CommuteStatus.COMPLETED && (
          <div className="mt-2 flex w-full flex-wrap justify-center gap-2">
            {!isOwner && (
              <Button
                variant={hasRated ? 'secondary' : 'outline'}
                onClick={() => setShowRatingModal(true)}
                disabled={hasRated}
                className={`flex items-center gap-2 ${!hasRated ? 'text-primary hover:text-primary' : ''}`}
              >
                <Star
                  className={`size-4 ${hasRated ? 'text-muted-foreground' : 'text-primary'}`}
                />
                {hasRated ? 'Rating Given' : 'Leave Rating'}
              </Button>
            )}
            <Button
              variant="destructive-outline"
              onClick={() => setShowReportModal(true)}
            >
              <Flag className="size-4" />
              Report Issue
            </Button>
            {showReportModal && (
              <ReportCommuteModal
                isOpen={showReportModal}
                commute={commute}
                onSubmit={handleReportSubmit}
                onClose={() => setShowReportModal(false)}
              />
            )}
          </div>
        )}

        {showRateModal && (
          <RateCommuteModal
            isOpen={showRateModal}
            onClose={() => setShowRatingModal(false)}
            onRatingSubmitted={() => setHasRated(true)}
            commute={commute}
            userId={userProfileData?.userId || ''}
          />
        )}

        {update && (
          <div className="mt-2 flex w-full flex-wrap justify-center gap-2">
            <div>
              <Button onClick={() => setShowUpdateModal(true)}>
                Update Commute
              </Button>
              {showUpdateModal && (
                <UpdateCommuteModal
                  isOpen={showUpdateModal}
                  commute={mapCommuteDetailsToUpdate(commute)}
                  onClose={() => setShowUpdateModal(false)}
                  onUpdate={(updatedData) =>
                    handleUpdateCommute?.(commute.commuteId, updatedData)
                  }
                />
              )}
            </div>
            <Button
              variant="destructive"
              onClick={() => setShowCancelModal(true)}
            >
              Cancel Commute
            </Button>
            {showCancelModal && (
              <CancelCommuteModal
                isOpen={showCancelModal}
                commute={commute}
                onClose={() => setShowCancelModal(false)}
                onCancelCommute={() => confirmCancel(commute.commuteId)}
              />
            )}
          </div>
        )}
      </CardFooter>

      {showPaymentModal && (
        <PaymentModal
          userId={userProfileData?.userId || ''}
          commuteId={commute.commuteId}
          isOpen={showPaymentModal}
          onProceed={() => {
            setShowPaymentModal(false);
            setPaymentInProgress(true);
          }}
          onSuccess={handlePaymentSuccess}
          onCloseAction={closePaymentModal}
          tripDetails={{
            from: toTitleCase(commute.startLocation.locationName),
            to: commute.universities.universityName,
            date: formatReadableDate(commute.departureDateTime),
            price: Number(commute.cost?.costPerPerson ?? 0).toFixed(2),
            seats: commute.availableSeats,
          }}
          stripeCustomerId={stripeCustomerId}
        />
      )}
      <PaymentProcessingModal isProcessing={paymentInProgress} />
    </Card>
  );
};

CommuteCard.displayName = 'CommuteCard';

export default CommuteCard;
