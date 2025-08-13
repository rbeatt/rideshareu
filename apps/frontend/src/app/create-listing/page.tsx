'use client';

import { Button } from '@components/common/button';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@components/common/card';
import DatePicker from '@components/common/date-picker';
import DropdownSelect from '@components/common/dropdown-select';
import { Input } from '@components/common/input';
import { Label } from '@components/common/label';
import { Textarea } from '@components/common/textarea';
import WithSpinner from '@components/common/with-spinner';
import withAuth from '@components/protected-route';
import RecurringCommute from '@components/recurring-commute';
import Notifications from '@lib/constants/messages';
import { useAuth } from '@lib/context/auth-context';
import { useCommute } from '@lib/context/commute-context';
import { useStartLocation } from '@lib/context/location-context';
import { useProfile } from '@lib/context/profile-context';
import { useStripe } from '@lib/context/stripe-context';
import { useStripeCustomer } from '@lib/context/stripe-customer-context';
import { useToast } from '@lib/context/toast-context';
import type { CommuteCreate } from '@lib/types/commute';
import { CommuteStatus } from '@lib/types/commute-status';
import { CommuteType } from '@lib/types/commute-type';
import { ToastType } from '@lib/types/toast';
import { getUserId, toTitleCase, TransportOptions } from '@lib/utils';
import { format } from 'date-fns';
import { CreditCard } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';

function CreateListing() {
  const router = useRouter();
  const [startLocationOptions, setStartLocationOptions] = useState<
    { value: string; label: string }[]
  >([]);
  const [isLoadingInfo, setIsLoadingInfo] = useState(true);
  const [profileVehicleId, setProfileVehicleId] = useState<number | null>(null);
  const [isRecurring, setIsRecurring] = useState(false);
  const [departureDate, setDepartureDate] = useState<Date | undefined>(
    undefined,
  );
  const [selectedHour, setSelectedHour] = useState<string>('12');
  const [selectedMinute, setSelectedMinute] = useState<string>('00');
  const [selectedAMPM, setSelectedAMPM] = useState<string>('AM');
  const [recurringValidationError, setRecurringValidationError] =
    useState(false);
  const [hasPaymentMethod, setHasPaymentMethod] = useState(false);
  const [isPaymentLoading, setIsPaymentLoading] = useState(false);
  const [formSubmitted, setFormSubmitted] = useState(false);

  const { getStartLocations } = useStartLocation();
  const { addToast } = useToast();
  const { viewUserProfile } = useProfile();
  const { getUser } = useAuth();
  const { createCommute, isLoading } = useCommute();
  const { getStripeCustomerId } = useStripeCustomer();
  const { createSetupSession } = useStripe();

  const [commuteData, setCommuteData] = useState<CommuteCreate>({
    userId: 'undefined',
    startLocationId: null,
    transportMode: null,
    availableSeats: 1,
    maxSeats: 1,
    departureDateTime: '',
    commuteStatus: CommuteStatus.NOT_STARTED,
    vehicleId: 10177,
    description: '',
    universityId: 1,
    recurringDays: [],
  });

  const hours = Array.from({ length: 12 }, (_, i) => {
    const hour = (i + 1).toString().padStart(2, '0');
    return { value: hour, label: hour };
  });

  const minutes = Array.from({ length: 60 }, (_, i) => {
    const minute = i.toString().padStart(2, '0');
    return { value: minute, label: minute };
  });

  const ampm = [
    { value: 'AM', label: 'AM' },
    { value: 'PM', label: 'PM' },
  ];

  const handleInputChange = (
    key: string,
    value: string | number | string[],
  ) => {
    setCommuteData((prevState) => ({ ...prevState, [key]: value }));

    if (key === 'recurringDays' && formSubmitted) {
      validateForm();
    }
  };

  const checkPaymentMethod = useCallback(async () => {
    const userId = await getUserId(getUser);
    if (userId) {
      const result = await getStripeCustomerId(userId);
      setHasPaymentMethod(result.success && !!result.stripeCustomerId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!isRecurring) {
      handleInputChange('recurringDays', []);
      if (formSubmitted) {
        setRecurringValidationError(false);
      }
    } else if (formSubmitted) {
      validateForm();
    }
  }, [isRecurring, formSubmitted]);

  useEffect(() => {
    const fetchInfo = async () => {
      const userId = await getUserId(getUser);
      if (userId) {
        const [profileResponse, locationResponse] = await Promise.all([
          viewUserProfile(userId),
          getStartLocations(),
        ]);

        const locations = locationResponse?.location ?? [];
        if (Array.isArray(locations)) {
          const options = locations
            .filter(
              ({ locationId, locationName }) => locationId && locationName,
            )
            .map(({ locationId, locationName }) => ({
              value: String(locationId),
              label: toTitleCase(locationName),
            }));

          setStartLocationOptions(options);
        } else {
          console.error(
            'Unexpected response format for start locations:',
            locationResponse,
          );
        }

        if (profileResponse.success && profileResponse.profile) {
          const { userId, vehicleId, universityId } = profileResponse.profile;
          setProfileVehicleId(vehicleId);
          setCommuteData((prev) => ({
            ...prev,
            userId,
            vehicleId,
            universityId,
          }));
        } else {
          console.error(
            `fetchUserProfile: Error fetching user profile. Message: ${profileResponse.message || 'Unknown error'}`,
          );
          addToast(Notifications.PROFILE.FETCH_ERROR, ToastType.ERROR);
        }
      } else {
        console.error(
          'fetchUserProfile: Failed to retrieve user ID from authentication context.',
        );
        addToast(Notifications.PROFILE.FETCH_ERROR_NO_USER_ID, ToastType.ERROR);
      }
      setIsLoadingInfo(false);
    };

    fetchInfo();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    checkPaymentMethod();
  }, [checkPaymentMethod]);

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        checkPaymentMethod();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () =>
      document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [checkPaymentMethod]);

  useEffect(() => {
    setCommuteData((prevState) => ({
      ...prevState,
      vehicleId:
        prevState.transportMode === CommuteType.CAR
          ? prevState.vehicleId
          : 10177,
    }));
  }, [commuteData.transportMode]);

  const validateForm = () => {
    let isValid = true;

    if (isRecurring && commuteData.recurringDays.length === 0) {
      setRecurringValidationError(true);
      isValid = false;
    } else {
      setRecurringValidationError(false);
    }

    return isValid;
  };

  const handleCreateCommute = async () => {
    setFormSubmitted(true);

    if (!validateForm()) {
      addToast('Please select a Recurring Commute day', ToastType.ERROR);
      return;
    }

    if (!hasPaymentMethod && commuteData.transportMode === CommuteType.CAR) {
      addToast(Notifications.COMMUTE.CREATE_NO_PAYMENT_METHOD, ToastType.ERROR);
      return;
    }

    if (commuteData.availableSeats > 10) {
      addToast(Notifications.COMMUTE.COMMUTE_SEATS_ERROR, ToastType.ERROR);
      return;
    }
    if (
      commuteData.startLocationId === null ||
      commuteData.transportMode === null
    ) {
      addToast(Notifications.COMMUTE.COMMUTE_BLANK_ERROR, ToastType.ERROR);
      return;
    }
    if (
      commuteData.transportMode == CommuteType.CAR &&
      commuteData.availableSeats > 5
    ) {
      addToast(Notifications.COMMUTE.COMMUTE_CAR_SEATS_ERROR, ToastType.ERROR);
      return;
    }
    let departureDateTime = '';
    if (departureDate) {
      const now = new Date();
      const dateWithTime = new Date(departureDate);
      const hourNum = Number.parseInt(selectedHour, 10);
      const minuteNum = Number.parseInt(selectedMinute, 10);

      let hour24: number;
      if (selectedAMPM === 'AM') {
        hour24 = hourNum === 12 ? 0 : hourNum;
      } else {
        hour24 = hourNum === 12 ? 12 : hourNum + 12;
      }
      const oneHour = 60 * 60 * 1000;
      dateWithTime.setHours(hour24, minuteNum, 0, 0);
      if (dateWithTime.getTime() <= now.getTime() + oneHour) {
        addToast(Notifications.COMMUTE.TIME_ERROR, ToastType.ERROR);
        return;
      }
      departureDateTime = format(dateWithTime, "yyyy-MM-dd'T'HH:mm");
      setCommuteData((prev) => ({ ...prev, departureDateTime }));
    }

    const response = await createCommute({ ...commuteData, departureDateTime });
    if (response.success) {
      addToast(Notifications.COMMUTE.CREATE_SUCCESS, ToastType.SUCCESS);
      setTimeout(() => {
        router.push('/dashboard');
      }, 2000);
    } else {
      addToast(Notifications.COMMUTE.CREATE_ERROR, ToastType.ERROR);
    }
  };

  const handleAddPaymentMethod = async () => {
    setIsPaymentLoading(true);
    try {
      const userId = await getUserId(getUser);
      if (!userId) {
        addToast(Notifications.GENERAL.FETCH_ERROR, ToastType.ERROR);
        return;
      }
      const origin = window.location.origin;
      const successUrl = `${origin}/payments/success`;
      const cancelUrl = `${origin}/payments/failed`;

      const result = await createSetupSession({
        userId,
        successUrl,
        cancelUrl,
      });

      if (result.success && result.checkoutUrl) {
        addToast(Notifications.PAYMENT.SETUP_REDIRECT, ToastType.SUCCESS);
        window.open(result.checkoutUrl, '_blank');
      } else {
        console.error('Error creating setup session:', result.message);
        addToast(
          Notifications.PAYMENT.SETUP_INITIATION_FAILED,
          ToastType.ERROR,
        );
      }
    } catch (err) {
      console.error('Error adding payment method:', err);
      addToast(Notifications.PAYMENT.SETUP_INITIATION_FAILED, ToastType.ERROR);
    } finally {
      setIsPaymentLoading(false);
    }
  };

  useEffect(() => {
    if (commuteData.transportMode !== CommuteType.CAR) {
      setCommuteData((prevState) => ({
        ...prevState,
        vehicleId: 10177,
      }));
    } else {
      setCommuteData((prevState) => ({
        ...prevState,
        vehicleId: profileVehicleId,
      }));
    }
  }, [commuteData.transportMode, profileVehicleId]);

  return (
    <WithSpinner isLoading={isLoadingInfo}>
      <div
        id="create-listing-page"
        className="flex min-h-[calc(100dvh-4rem)] items-center justify-center p-4"
      >
        <Card className="w-full max-w-xl">
          <CardHeader>
            <CardTitle className="text-xl font-semibold">
              Create a New Ride Listing
            </CardTitle>
            <p className="text-muted-foreground text-sm">
              Share your journey with fellow students
            </p>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="origin">Start Location</Label>
              <DropdownSelect
                placeholder={
                  isLoadingInfo
                    ? 'Loading locations...'
                    : 'Select start location'
                }
                options={startLocationOptions}
                onChange={(value) =>
                  handleInputChange('startLocationId', Number(value))
                }
                isLoading={isLoadingInfo}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="departureDate">Departure Date & Time</Label>
              <DatePicker
                date={departureDate}
                onSelect={setDepartureDate}
                disabledDays={true}
              />
              <div className="flex flex-col gap-2 sm:flex-row">
                <div id="hourDropdown">
                  <DropdownSelect
                    placeholder="Hour"
                    options={hours}
                    defaultValue={selectedHour}
                    onChange={(value) => setSelectedHour(value)}
                  />
                </div>
                <DropdownSelect
                  placeholder="Minute"
                  options={minutes}
                  defaultValue={selectedMinute}
                  onChange={(value) => setSelectedMinute(value)}
                />
                <DropdownSelect
                  placeholder="AM/PM"
                  options={ampm}
                  defaultValue={selectedAMPM}
                  onChange={(value) => setSelectedAMPM(value)}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="availableSeats">Available Seats</Label>
              <Input
                type="number"
                id="availableSeats"
                min="1"
                max="10"
                value={commuteData.availableSeats}
                onChange={(e) => {
                  handleInputChange('availableSeats', Number(e.target.value));
                  handleInputChange('maxSeats', Number(e.target.value));
                }}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="transportMode">Commute Type</Label>
              <DropdownSelect
                placeholder="Select Commute Type"
                options={TransportOptions}
                onChange={(value) =>
                  handleInputChange('transportMode', value as CommuteType)
                }
                isLoading={isLoadingInfo}
              />
            </div>

            <RecurringCommute
              isRecurring={isRecurring}
              setIsRecurring={setIsRecurring}
              recurringDays={commuteData.recurringDays}
              setRecurringDays={(value) =>
                handleInputChange('recurringDays', value)
              }
              validationError={recurringValidationError}
            />

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={commuteData.description}
                onChange={(e) =>
                  handleInputChange('description', e.target.value)
                }
                placeholder="Enter your description here"
                rows={4}
              />
            </div>

            {commuteData.transportMode === CommuteType.CAR &&
              hasPaymentMethod && (
                <div className="rounded-md border border-green-200 bg-green-50 p-4">
                  <div className="flex items-center">
                    <div className="flex-shrink-0">
                      <CreditCard className="h-5 w-5 text-green-600" />
                    </div>
                    <div className="ml-3">
                      <p className="text-sm font-medium text-green-800">
                        Payment method on file. You can update it anytime in
                        your{' '}
                        <Link
                          href="/account-information"
                          className="font-semibold underline hover:text-green-600"
                        >
                          profile settings
                        </Link>
                        .
                      </p>
                    </div>
                  </div>
                </div>
              )}

            {commuteData.transportMode === CommuteType.CAR &&
              !hasPaymentMethod && (
                <Button
                  className="flex w-full items-center justify-center space-x-2"
                  variant="outline"
                  onClick={handleAddPaymentMethod}
                  disabled={isPaymentLoading}
                >
                  <CreditCard className="h-5 w-5" />
                  <span>
                    {isPaymentLoading ? 'Processing...' : 'Add Payment Method'}
                  </span>
                </Button>
              )}
            <Button
              className="w-full"
              onClick={handleCreateCommute}
              disabled={isLoading}
            >
              {isLoading || isLoadingInfo ? 'Creating...' : 'Create Listing'}
            </Button>
          </CardContent>
        </Card>
      </div>
    </WithSpinner>
  );
}

export default withAuth(CreateListing);
