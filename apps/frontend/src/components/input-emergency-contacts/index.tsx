import { Input } from '@components/common/input';
import { Label } from '@components/common/label';
import { UserProfile } from '@lib/types/user-profile';
import React, { useState } from 'react';

interface EmergencyContactsProps {
  userProfile?: UserProfile;
  handleInputChange: (field: keyof UserProfile, value: string) => void;
}

const InputEmergencyContacts: React.FC<EmergencyContactsProps> = ({
  userProfile,
  handleInputChange,
}) => {
  const [isEmailValid, setIsEmailValid] = useState(true);

  const validateEmail = (email: string) => {
    if (!email) {
      setIsEmailValid(true);
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    setIsEmailValid(emailRegex.test(email));
  };

  return (
    <div>
      <hr className="mb-4 border-gray-300" />
      <p className="mb-4 text-xl font-semibold leading-none tracking-tight">
        Emergency Contact Details
      </p>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="emergencyFirstName">First Name</Label>
          <Input
            id="emergencyFirstName"
            placeholder="Enter contact's first name"
            required={false}
            pattern="^([A-Z][a-z]*)( [A-Z][a-z]*)*$"
            onInvalid={(e) =>
              (e.target as HTMLInputElement).setCustomValidity(
                'Must start with capital and not contain numbers or special characters',
              )
            }
            onInput={(e) =>
              (e.target as HTMLInputElement).setCustomValidity('')
            }
            defaultValue={userProfile?.emergencyFirstName}
            onChange={(e) =>
              handleInputChange('emergencyFirstName', e.target.value)
            }
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="emergencyLastName">Last Name</Label>
          <Input
            id="emergencyLastName"
            placeholder="Enter contact's last name"
            pattern="^[A-Za-z]+$"
            onInvalid={(e) =>
              (e.target as HTMLInputElement).setCustomValidity(
                'Do not use numbers or special characters',
              )
            }
            onInput={(e) =>
              (e.target as HTMLInputElement).setCustomValidity('')
            }
            required={false}
            defaultValue={userProfile?.emergencyLastName}
            onChange={(e) =>
              handleInputChange('emergencyLastName', e.target.value)
            }
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="emergencyEmail">Email</Label>
          <Input
            id="emergencyEmail"
            placeholder="Enter contact's email"
            defaultValue={userProfile?.emergencyEmail}
            required={false}
            onChange={(e) => {
              handleInputChange('emergencyEmail', e.target.value);
              validateEmail(e.target.value);
            }}
            type="email"
            autoCapitalize="none"
            autoComplete="email"
            autoCorrect="off"
            isError={!isEmailValid}
          />
          <div className="min-h-[20px]">
            {!isEmailValid && (
              <p className="text-sm text-red-500">
                Please enter a valid email address.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default InputEmergencyContacts;
