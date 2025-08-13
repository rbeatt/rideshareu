'use client';

import { Avatar, AvatarFallback, AvatarImage } from '@components/common/avatar';
import { Button } from '@components/common/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@components/common/card';
import { Input } from '@components/common/input';
import { Label } from '@components/common/label';
import WithSpinner from '@components/common/with-spinner';
import InputEmergencyContacts from '@components/input-emergency-contacts';
import withAuth from '@components/protected-route';
import UniversityDropdown from '@components/university-dropdown';
import VehicleDropdown from '@components/vehicle-dropdown';
import Notifications from '@lib/constants/messages';
import { useAuth } from '@lib/context/auth-context';
import { useProfile } from '@lib/context/profile-context';
import { useToast } from '@lib/context/toast-context';
import { ToastType } from '@lib/types/toast';
import { CreateUserProfile } from '@lib/types/user-profile';
import { useRouter } from 'next/navigation';
import React, { useEffect, useState } from 'react';

function CreateProfile() {
  const router = useRouter();
  const { user, getUser } = useAuth();
  const { createUserProfile, uploadAvatar, isProfileLoading } = useProfile();
  const { addToast } = useToast();

  const [isSuccess, setIsSuccess] = useState(false);
  const [avatar, setAvatar] = useState<string | null>(null);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);

  const [createUserProfileData, setCreateUserProfile] =
    useState<CreateUserProfile>({
      userId: '',
      firstName: '',
      lastName: '',
      vehicleId: 5932,
      universityId: -1,
      emergencyFirstName: '',
      emergencyLastName: '',
      emergencyEmail: '',
    });

  useEffect(() => {
    const fetchUser = async () => {
      const userResponse = await getUser();
      if (userResponse.success && userResponse.user) {
        const { userId } = userResponse.user;
        console.info(
          `fetchUser: Successfully retrieved user data. User ID: ${userId}`,
        );
        setCreateUserProfile((prevState) => ({
          ...prevState,
          userId: userId,
        }));
      } else {
        console.error(
          'fetchUser: Unable to retrieve user information. Check if the user is authenticated.',
        );
        addToast(Notifications.PROFILE.FETCH_ERROR, ToastType.ERROR);
      }
    };
    fetchUser();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleInputChange = (key: string, value: string | number) => {
    setCreateUserProfile((prev) => ({ ...prev, [key]: value }));
  };

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setAvatar(URL.createObjectURL(file));
      setAvatarFile(file);
    }
  };

  const handleCreateUserProfile = async (
    e: React.FormEvent<HTMLFormElement>,
  ) => {
    e.preventDefault();

    const { emergencyFirstName, emergencyLastName, emergencyEmail } =
      createUserProfileData;
    const isAnyEmergencyFieldFilled =
      emergencyFirstName || emergencyLastName || emergencyEmail;
    const isAllEmergencyFieldsFilled =
      emergencyFirstName && emergencyLastName && emergencyEmail;

    if (isAnyEmergencyFieldFilled && !isAllEmergencyFieldsFilled) {
      addToast(Notifications.EMERGENCY_CONTACTS.CREATE_ERROR, ToastType.ERROR);
      return;
    }

    if (user) {
      const response = await createUserProfile(createUserProfileData);
      if (response.success) {
        if (avatarFile) {
          const response = await uploadAvatar(
            createUserProfileData.userId,
            avatarFile,
          );
          if (!response.success) {
            addToast(Notifications.PROFILE.CREATE_ERROR, ToastType.ERROR);
          }
        }
        addToast(Notifications.PROFILE.CREATE_SUCCESS, ToastType.SUCCESS);
        setIsSuccess(true);
        setTimeout(() => {
          router.push('/dashboard');
        }, 1000);
      } else {
        addToast(Notifications.PROFILE.CREATE_ERROR, ToastType.ERROR);
      }
    } else {
      addToast(Notifications.PROFILE.CREATE_ERROR_NO_USER_ID, ToastType.ERROR);
    }
  };

  return (
    <WithSpinner isLoading={isProfileLoading || isSuccess}>
      <div id="create-profile-page" className="container mx-auto p-4">
        <Card>
          <CardHeader>
            <CardTitle id="profile-title">Create Your Profile</CardTitle>
            <CardDescription id="profile-description">
              Enter your personal details
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              <div className="flex items-center gap-4">
                <div className="size-24">
                  <Avatar
                    className="h-[96px] w-[96px] cursor-pointer"
                    onClick={() => document.getElementById('avatar')?.click()}
                  >
                    {avatar && (
                      <AvatarImage
                        src={avatar}
                        alt="Profile avatar"
                        className="object-cover"
                      />
                    )}
                    <AvatarFallback className="flex items-center justify-center text-2xl font-semibold">
                      User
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
                  variant="outline"
                  onClick={() => document.getElementById('avatar')?.click()}
                >
                  Upload Avatar
                </Button>
                <p className="text-muted-foreground text-sm">
                  Please upload your avatar as a PNG
                </p>
              </div>
              <form id="create-profile-form" onSubmit={handleCreateUserProfile}>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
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
                      onChange={(e) =>
                        handleInputChange('lastName', e.target.value)
                      }
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      required
                      placeholder="Enter your email"
                      defaultValue={user?.email}
                      disabled={!!user?.email}
                    />
                  </div>

                  <VehicleDropdown
                    onDescriptionChangeAction={(value) =>
                      handleInputChange('vehicleId', value)
                    }
                  />

                  <UniversityDropdown
                    onChangeAction={(value) =>
                      handleInputChange('universityId', value)
                    }
                  />
                </div>

                <InputEmergencyContacts handleInputChange={handleInputChange} />

                <Button className="w-full sm:w-auto" type="submit">
                  Create Profile
                </Button>
              </form>
            </div>
          </CardContent>
        </Card>
      </div>
    </WithSpinner>
  );
}

export default withAuth(CreateProfile);
