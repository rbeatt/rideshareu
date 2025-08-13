'use client';

import { Avatar, AvatarFallback, AvatarImage } from '@components/common/avatar';
import { Button } from '@components/common/button';
import { Card, CardContent, CardDescription } from '@components/common/card';
import { Input } from '@components/common/input';
import { Label } from '@components/common/label';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@components/common/tabs';
import WithSpinner from '@components/common/with-spinner';
import CommuteCard from '@components/commute-card';
import EmailChangeDetails from '@components/emails/change-details';
import EmailPaymentMethodDetails from '@components/emails/payment-method-details';
import EmailTemplate from '@components/emails/template';
import InputEmergencyContacts from '@components/input-emergency-contacts';
import withAuth from '@components/protected-route';
import UniversityDropdown from '@components/university-dropdown';
import VehicleDropdown from '@components/vehicle-dropdown';
import Notifications from '@lib/constants/messages';
import { useAuth } from '@lib/context/auth-context';
import { useCommute } from '@lib/context/commute-context';
import { useEmail } from '@lib/context/email-context';
import { usePayment } from '@lib/context/payment-context';
import { useProfile } from '@lib/context/profile-context';
import { useStripe } from '@lib/context/stripe-context';
import { useStripeCustomer } from '@lib/context/stripe-customer-context';
import { useToast } from '@lib/context/toast-context';
import { CommuteUpdate } from '@lib/types/commute';
import { ToastType } from '@lib/types/toast';
import { CreateUserProfile } from '@lib/types/user-profile';
import { clearField, isOwner } from '@lib/utils';
import { CreditCard } from 'lucide-react';
import React, { FormEvent, useEffect, useRef, useState } from 'react';
import ReactDOMServer from 'react-dom/server';

function AccountProfile() {
  const {
    userProfile,
    viewUserProfile,
    updateUserProfile,
    uploadAvatar,
    isProfileLoading,
  } = useProfile();
  const { user, changePassword, changeEmail, getUser } = useAuth();

  const {
    commutesCombined,
    commuteHistory,
    joinedCommutes,
    getUserCommuteCombinedByID,
    cancelCommute,
    updateCommute,
    getCommuteHistory,
    getJoinedCommutes,
    isLoading,
  } = useCommute();

  const { addToast } = useToast();
  const { sendEmail } = useEmail();
  const { getStripeCustomerId } = useStripeCustomer();
  const { createSetupSession } = useStripe();
  const { initiatePaymentUpdate, joinPayment } = usePayment();

  const [hasPaymentMethod, setHasPaymentMethod] = useState(false);
  const [isPaymentPending, setIsPaymentPending] = useState(false);
  const [isInitializing, setIsInitializing] = useState(true);
  const [updateUserProfileData, setUpdateUserProfileData] =
    useState<CreateUserProfile>({
      userId: '',
      firstName: '',
      lastName: '',
      vehicleId: 10177,
      universityId: -1,
      emergencyFirstName: '',
      emergencyLastName: '',
      emergencyEmail: '',
    });
  const newPasswordRef = useRef<HTMLInputElement>(null);
  const confirmNewPasswordRef = useRef<HTMLInputElement>(null);
  const newEmailRef = useRef<HTMLInputElement>(null);

  const fetchUserCommutes = async (userId: string) => {
    await getUserCommuteCombinedByID(userId);
  };

  const fetchProfile = async () => {
    const userResponse = await getUser();
    if (userResponse.success && userResponse.user) {
      const { userId } = userResponse.user;
      setUpdateUserProfileData((prev) => ({ ...prev, userId }));

      const [profileResponse] = await Promise.all([
        viewUserProfile(userId),
        getCommuteHistory(userId),
        getJoinedCommutes(userId),
        getUserCommuteCombinedByID(userId),
      ]);

      if (profileResponse.success && profileResponse.profile) {
        const {
          firstName,
          lastName,
          vehicleId,
          universityId,
          emergencyFirstName,
          emergencyLastName,
          emergencyEmail,
        } = profileResponse.profile;
        setUpdateUserProfileData((prev) => ({
          ...prev,
          firstName,
          lastName,
          vehicleId,
          universityId,
          emergencyFirstName,
          emergencyLastName,
          emergencyEmail,
        }));
      } else {
        addToast(Notifications.PROFILE.FETCH_ERROR, ToastType.ERROR);
      }
    } else {
      addToast(Notifications.PROFILE.FETCH_ERROR, ToastType.ERROR);
    }
    setIsInitializing(false);
  };

  useEffect(() => {
    const initialiseData = async () => {
      await fetchProfile();
      if (user?.userId) {
        await getStripeCustomerId(user.userId);
      }
    };

    const checkPaymentMethod = async () => {
      if (user?.userId) {
        const result = await getStripeCustomerId(user.userId);
        setHasPaymentMethod(result.success && !!result.stripeCustomerId);
      }
    };

    initialiseData();
    checkPaymentMethod();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.userId, getStripeCustomerId]);

  useEffect(() => {
    const handleVisibilityChange = async () => {
      if (document.visibilityState === 'visible' && user?.userId) {
        const result = await getStripeCustomerId(user.userId);
        setHasPaymentMethod(result.success && !!result.stripeCustomerId);
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () =>
      document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [user?.userId, getStripeCustomerId]);

  useEffect(() => {
    if (user?.userId) {
      joinPayment(user.userId);
    }
  }, [user?.userId, joinPayment]);

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && user?.userId) {
      const response = await uploadAvatar(user.userId, file);
      if (response.success && response.message) {
        if (userProfile?.avatar) {
          URL.revokeObjectURL(userProfile?.avatar);
        }
        addToast(Notifications.PROFILE.AVATAR_SUCCESS, ToastType.SUCCESS);
      } else {
        addToast(Notifications.PROFILE.AVATAR_FAILURE, ToastType.ERROR);
      }
    }
  };

  const handleInputChange = (key: string, value: string | number) => {
    setUpdateUserProfileData((prev) => ({ ...prev, [key]: value }));
  };

  const handleUpdateUserProfile = async (e: React.FormEvent) => {
    e.preventDefault();

    setIsInitializing(true);

    const { emergencyFirstName, emergencyLastName, emergencyEmail } =
      updateUserProfileData;

    const emergencyContactExists =
      emergencyFirstName || emergencyLastName || emergencyEmail;
    const emergencyContactIncomplete =
      emergencyContactExists &&
      (!emergencyFirstName || !emergencyLastName || !emergencyEmail);

    if (emergencyContactIncomplete) {
      addToast(Notifications.EMERGENCY_CONTACTS.CREATE_ERROR, ToastType.ERROR);
      setIsInitializing(false);
      return;
    }

    const response = await updateUserProfile(updateUserProfileData);

    if (response.success) {
      addToast(Notifications.PROFILE.UPDATE_SUCCESS, ToastType.SUCCESS);
      fetchProfile();
    } else {
      addToast(Notifications.PROFILE.UPDATE_ERROR, ToastType.ERROR);
    }
  };

  const handleCancelCommute = async (commuteId: number) => {
    const response = await cancelCommute(commuteId);
    if (response.success && user) {
      addToast(Notifications.COMMUTE.CANCEL_SUCCESS, ToastType.SUCCESS);
      await fetchUserCommutes(user.userId);
    } else {
      addToast(Notifications.COMMUTE.CANCEL_ERROR, ToastType.ERROR);
    }
  };

  const handleUpdateCommute = async (
    commuteId: number,
    commuteData: CommuteUpdate,
  ) => {
    const response = await updateCommute(commuteId, commuteData);
    if (response.success && user) {
      addToast(Notifications.COMMUTE.UPDATE_SUCCESS, ToastType.SUCCESS);
      await fetchUserCommutes(user.userId);
    } else {
      addToast(Notifications.COMMUTE.UPDATE_ERROR, ToastType.ERROR);
    }
  };

  const handleChangePassword = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const form = e.currentTarget;
    const password = form['newPassword'].value;
    const confirmPassword = form['confirmNewPassword'].value;

    if (password !== confirmPassword) {
      addToast(Notifications.AUTH.PASSWORDS_NO_MATCH, ToastType.ERROR);
      clearField(newPasswordRef);
      clearField(confirmNewPasswordRef);
      return;
    }

    if (password.length < 8) {
      addToast(Notifications.AUTH.PASSWORD_INVALID, ToastType.ERROR);
      clearField(newPasswordRef);
      clearField(confirmNewPasswordRef);
      return;
    }

    const response = await changePassword(password);
    if (response.success && userProfile && user) {
      addToast(Notifications.AUTH.PASSWORD_CHANGE_SUCCESS, ToastType.SUCCESS);

      const htmlContent = ReactDOMServer.renderToStaticMarkup(
        <EmailTemplate title="Password Change">
          <EmailChangeDetails user={userProfile} updatedItem="Password" />
        </EmailTemplate>,
      );

      await sendEmail(htmlContent, user.email, 'RideShareU Password Updated');
    } else {
      addToast(Notifications.AUTH.PASSWORD_CHANGE_ERROR, ToastType.ERROR);
    }
    if (newPasswordRef.current) newPasswordRef.current.value = '';
    if (confirmNewPasswordRef.current) confirmNewPasswordRef.current.value = '';
  };

  const handleChangeEmail = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const form = e.currentTarget;
    const email = form['newEmail'].value;

    const UNIVERSITY_EMAIL_REGEX =
      /^[a-zA-Z0-9._%+-]+@([a-zA-Z0-9.-]+)\.ac\.uk$/;
    if (!UNIVERSITY_EMAIL_REGEX.test(email)) {
      addToast(Notifications.AUTH.EMAIL_INVALID, ToastType.ERROR);
      clearField(newEmailRef);
      return;
    }

    const response = await changeEmail(email);
    if (response.success && userProfile && user) {
      addToast(Notifications.AUTH.EMAIL_CHANGE_SUCCESS, ToastType.SUCCESS);

      const htmlContent = ReactDOMServer.renderToStaticMarkup(
        <EmailTemplate title={'Email Change'}>
          <EmailChangeDetails
            user={userProfile}
            updatedItem={'Email'}
          ></EmailChangeDetails>
        </EmailTemplate>,
      );

      await sendEmail(htmlContent, user.email, 'RideShareU Email Updated');
    } else {
      addToast(Notifications.AUTH.EMAIL_CHANGE_ERROR, ToastType.ERROR);
    }
  };

  const onUpdatePaymentMethodSuccess = async () => {
    if (userProfile && user?.email) {
      const htmlContent = ReactDOMServer.renderToStaticMarkup(
        <EmailTemplate title="Payment Method Saved">
          <EmailPaymentMethodDetails user={userProfile} />
        </EmailTemplate>,
      );
      try {
        await sendEmail(
          htmlContent,
          user.email,
          'RideShareU Payment Method Saved',
        );
      } catch (error) {
        console.error('Error sending payment update email:', error);
      }
    }
    addToast(Notifications.PAYMENT.SETUP_SUCCESS, ToastType.SUCCESS);
  };

  const handleUpdatePaymentMethod = async () => {
    if (!user?.userId) {
      addToast(Notifications.PROFILE.FETCH_ERROR, ToastType.ERROR);
      return;
    }

    setIsPaymentPending(true);

    initiatePaymentUpdate(onUpdatePaymentMethodSuccess, () => {
      addToast(Notifications.PAYMENT.SETUP_FAILED, ToastType.ERROR);
    });

    try {
      const { stripeCustomerId } = await getStripeCustomerId(user.userId);
      const origin = window.location.origin;
      const successUrl = `${origin}/payments/success`;
      const cancelUrl = `${origin}/payments/failed`;

      const { checkoutUrl, success } = await createSetupSession({
        userId: user.userId,
        stripeCustomerId,
        successUrl,
        cancelUrl,
      });

      if (success && checkoutUrl && userProfile && user) {
        addToast(Notifications.PAYMENT.SETUP_REDIRECT, ToastType.SUCCESS);
        setTimeout(() => {
          window.open(checkoutUrl, '_blank');
        }, 3000);
      } else {
        addToast(
          Notifications.PAYMENT.SETUP_INITIATION_FAILED,
          ToastType.ERROR,
        );
      }
    } catch (error) {
      console.error('Payment method update error:', error);
      addToast(Notifications.PAYMENT.SETUP_INITIATION_FAILED, ToastType.ERROR);
    }
    setIsPaymentPending(false);
  };

  return (
    <WithSpinner isLoading={isProfileLoading || isLoading || isInitializing}>
      <div
        id="account-profile"
        className="container mx-auto max-w-7xl p-4 sm:p-6 lg:p-8"
      >
        <Card>
          <CardContent>
            <Tabs defaultValue="profile">
              <TabsList
                id="tabs-list"
                className="mb-4f lex w-full flex-row space-x-6 overflow-x-auto whitespace-nowrap"
              >
                <TabsTrigger id="tab-profile" value="profile">
                  Profile
                </TabsTrigger>
                <TabsTrigger id="tab-settings" value="settings">
                  Settings
                </TabsTrigger>
                <TabsTrigger id="tab-active-commutes" value="active">
                  Active Commutes
                </TabsTrigger>
                <TabsTrigger id="tab-joined-commutes" value="joined">
                  Joined Commutes
                </TabsTrigger>
                <TabsTrigger id="tab-commute-history" value="history">
                  Commute History
                </TabsTrigger>
              </TabsList>
              <TabsContent id="profile-tab-content" value="profile">
                <div className="space-y-6">
                  <div
                    id="account-title"
                    className="mb-1 text-2xl font-semibold leading-none tracking-tight"
                  >
                    Your Profile
                  </div>
                  <CardDescription>
                    Update your personal details
                  </CardDescription>
                  <div id="avatar-section" className="flex items-center gap-4">
                    <div className="size-24">
                      <Avatar
                        className="h-[96px] w-[96px] cursor-pointer"
                        onClick={() =>
                          document.getElementById('avatar')?.click()
                        }
                      >
                        {userProfile?.avatar && (
                          <AvatarImage
                            src={userProfile.avatar}
                            alt="Profile avatar"
                            className="object-cover"
                          />
                        )}
                        <AvatarFallback className="flex items-center justify-center text-2xl font-semibold">
                          {(userProfile?.firstName?.[0] || '') +
                            (userProfile?.lastName?.[0] || '').toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <Input
                        id="avatar"
                        type="file"
                        accept="image/png"
                        className="hidden"
                        required={false}
                        onChange={handleAvatarChange}
                      />
                    </div>
                    <Button
                      id="change-avatar-button"
                      variant="outline"
                      onClick={() => document.getElementById('avatar')?.click()}
                    >
                      Change Avatar
                    </Button>
                    <p className={'text-muted-foreground text-sm'}>
                      Please upload your avatar as a PNG
                    </p>
                  </div>
                  <form onSubmit={handleUpdateUserProfile}>
                    <div className="my-4 grid grid-cols-1 gap-4 md:grid-cols-2">
                      <div className="space-y-2">
                        <Label htmlFor="firstName">First Name</Label>
                        <Input
                          id="firstName"
                          required
                          pattern="^([A-Z][a-zA-Z]*)( [A-Z][a-zA-Z]*)*$"
                          onInvalid={(e) =>
                            (e.target as HTMLInputElement).setCustomValidity(
                              'Must start with capital and not contain numbers or special characters',
                            )
                          }
                          onInput={(e) =>
                            (e.target as HTMLInputElement).setCustomValidity('')
                          }
                          placeholder="Enter your first name"
                          defaultValue={userProfile?.firstName}
                          onChange={(e) =>
                            handleInputChange('firstName', e.target.value)
                          }
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="lastName">Last Name</Label>
                        <Input
                          id="lastName"
                          required
                          pattern="^(?!.*'.*')(?:[A-Z][a-zA-Z']*)(?: [A-Z][a-zA-Z']*)*$"
                          onInvalid={(e) =>
                            (e.target as HTMLInputElement).setCustomValidity(
                              'Must start with capital and not contain numbers or special characters',
                            )
                          }
                          onInput={(e) =>
                            (e.target as HTMLInputElement).setCustomValidity('')
                          }
                          placeholder="Enter your last name"
                          defaultValue={userProfile?.lastName}
                          onChange={(e) =>
                            handleInputChange('lastName', e.target.value)
                          }
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="email">Email</Label>
                        <Input
                          id="email"
                          required
                          placeholder="Enter your email"
                          defaultValue={user?.email}
                          disabled={!!user?.email}
                        />
                      </div>

                      <div className="space-y-2">
                        <UniversityDropdown
                          defaultUni={userProfile?.universityId.toString()}
                          onChangeAction={(value) =>
                            handleInputChange('universityId', value)
                          }
                        />
                      </div>

                      <div className="space-y-2">
                        <VehicleDropdown
                          defaultVehicleId={userProfile?.vehicleId.toString()}
                          defaultMake={userProfile?.vehicles.make}
                          onDescriptionChangeAction={(value) =>
                            handleInputChange('vehicleId', value)
                          }
                        />
                      </div>
                    </div>

                    <InputEmergencyContacts
                      userProfile={userProfile}
                      handleInputChange={handleInputChange}
                    />
                    <Button
                      id="update-profile-button"
                      className="w-full sm:w-auto"
                      type={'submit'}
                    >
                      Update Profile
                    </Button>
                  </form>
                </div>
              </TabsContent>
              <TabsContent id="settings-tab-content" value="settings">
                <div className="justify-left mb-10 flex flex-col space-y-1">
                  <div className="text-2xl font-semibold leading-none tracking-tight">
                    Profile Settings
                  </div>
                  <div className="text-muted-foreground text-sm">
                    Edit your account settings
                  </div>
                </div>

                <form onSubmit={handleChangePassword} className="mb-10">
                  <div className="mb-4 text-xl font-semibold leading-none tracking-tight">
                    Change Password
                  </div>
                  <div className="flex flex-col space-y-6 sm:flex-row sm:space-x-6 sm:space-y-0">
                    <div className="flex-1 space-y-2">
                      <Label htmlFor="newPassword"> New Password</Label>
                      <Input
                        id="newPassword"
                        type="password"
                        required
                        ref={newPasswordRef}
                        minLength={8}
                      />
                    </div>
                    <div className="flex-1 space-y-2">
                      <Label htmlFor="confirmNewPassword">
                        Confirm New Password
                      </Label>
                      <Input
                        id="confirmNewPassword"
                        type="password"
                        required
                        ref={confirmNewPasswordRef}
                        minLength={8}
                        className="w-full"
                      />
                    </div>
                  </div>
                  <Button
                    id="change-password-button"
                    type="submit"
                    className="mt-6 w-full sm:mt-4 sm:w-1/5"
                  >
                    Change Password
                  </Button>
                </form>

                <hr className="mb-10 border-gray-300" />

                <form onSubmit={handleChangeEmail}>
                  <div className="mb-4 text-xl font-semibold leading-none tracking-tight">
                    Change Email
                  </div>
                  <div className="flex flex-col space-y-6 sm:flex-row sm:space-x-6 sm:space-y-0">
                    <div className="flex-1 space-y-2">
                      <Label htmlFor="currentEmail">Current Email</Label>
                      <Input
                        id="email"
                        placeholder="Enter your email"
                        defaultValue={user?.email}
                        disabled={!!user?.email}
                        className="w-full"
                      />
                    </div>
                    <div className="flex-1 space-y-2">
                      <Label htmlFor="newEmail">New Email Address</Label>
                      <Input
                        id="newEmail"
                        placeholder="your.name@qub.ac.uk"
                        ref={newEmailRef}
                        type="email"
                        autoCapitalize="none"
                        autoComplete="email"
                        autoCorrect="off"
                        required
                        className="w-full"
                      />
                    </div>
                  </div>
                  <Button
                    id="change-email-button"
                    type="submit"
                    className="mt-6 w-full sm:mt-4 sm:w-1/5"
                  >
                    Change Email Address
                  </Button>
                </form>

                <hr className="my-10 border-gray-300" />

                <form onSubmit={(e) => e.preventDefault()}>
                  <div className="mb-4 text-xl font-semibold leading-none tracking-tight">
                    Payment Method
                  </div>
                  <div className="flex flex-col space-y-6 sm:flex-row sm:space-x-6 sm:space-y-0">
                    <Button
                      id="update-payment-button"
                      type="button"
                      onClick={handleUpdatePaymentMethod}
                      disabled={
                        isProfileLoading || isLoading || isPaymentPending
                      }
                      variant={hasPaymentMethod ? undefined : 'outline'}
                      className="flex items-center space-x-2"
                    >
                      <CreditCard className="h-5 w-5" />
                      <span>
                        {isPaymentPending
                          ? 'Processing...'
                          : hasPaymentMethod
                            ? 'Update Payment Method'
                            : 'Add Payment Method'}
                      </span>
                    </Button>
                  </div>
                </form>
              </TabsContent>
              <TabsContent id="active-commutes" value="active">
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {commutesCombined && commutesCombined.length === 0 ? (
                    <Label>No active rides found.</Label>
                  ) : (
                    commutesCombined
                      ?.sort(
                        (a, b) =>
                          new Date(a.departureDateTime).getTime() -
                          new Date(b.departureDateTime).getTime(),
                      )
                      .map((commute) => (
                        <CommuteCard
                          key={commute.commuteId}
                          commute={commute}
                          dashboard={false}
                          update={true}
                          handleCancelCommute={handleCancelCommute}
                          handleUpdateCommute={handleUpdateCommute}
                        />
                      ))
                  )}
                </div>
              </TabsContent>
              <TabsContent id="joined-commutes" value="joined">
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {joinedCommutes && joinedCommutes.length === 0 ? (
                    <Label>No joined commutes found.</Label>
                  ) : (
                    joinedCommutes
                      ?.sort(
                        (a, b) =>
                          new Date(a.departureDateTime).getTime() -
                          new Date(b.departureDateTime).getTime(),
                      )
                      .map((commute) => (
                        <CommuteCard
                          key={commute.commuteId}
                          commute={commute}
                          dashboard={false}
                          update={false}
                          userId={user?.userId}
                          joinedCommute={true}
                          userProfileData={userProfile}
                        />
                      ))
                  )}
                </div>
              </TabsContent>
              <TabsContent id="commute-history" value="history">
                {commuteHistory.length === 0 ? (
                  <Label>No commute history available.</Label>
                ) : (
                  <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {commuteHistory
                      .sort(
                        (a, b) =>
                          new Date(a.departureDateTime).getTime() -
                          new Date(b.departureDateTime).getTime(),
                      )
                      .map((commute) => (
                        <CommuteCard
                          key={commute.commuteId}
                          commute={commute}
                          dashboard={false}
                          history={true}
                          userProfileData={userProfile}
                          isOwner={isOwner(
                            user?.userId,
                            commute.userProfile.userId,
                          )}
                        />
                      ))}
                  </div>
                )}
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </WithSpinner>
  );
}

export default withAuth(AccountProfile);
