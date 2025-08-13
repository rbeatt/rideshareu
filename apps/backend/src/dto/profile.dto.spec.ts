import { validate } from 'class-validator';
import { validateWithPipe } from '../../test/utils';
import {
  UpdateProfileBody,
  UpdateUserProfileData,
  UserProfileData,
  VehicleMake,
} from './profile.dto';

describe('Profile DTOs', () => {
  describe('UpdateUserProfileData', () => {
    it('should validate a correct UpdateUserProfileData', async () => {
      const updateUserProfileData = new UpdateUserProfileData();
      updateUserProfileData.firstName = 'John';
      updateUserProfileData.lastName = 'Doe';
      updateUserProfileData.vehicleId = 1;
      updateUserProfileData.universityId = 1;
      updateUserProfileData.emergencyFirstName = 'Jane';
      updateUserProfileData.emergencyLastName = 'Doe';
      updateUserProfileData.emergencyEmail = 'janeDoe@test.co.uk';

      const errors = await validate(updateUserProfileData);
      expect(errors.length).toBe(0);
    });

    it('should fail validation for empty first name', async () => {
      const updateUserProfileData = new UpdateUserProfileData();
      updateUserProfileData.firstName = '';
      updateUserProfileData.lastName = 'Doe';
      updateUserProfileData.vehicleId = 1;
      updateUserProfileData.universityId = 1;
      updateUserProfileData.emergencyFirstName = 'Jane';
      updateUserProfileData.emergencyLastName = 'Doe';
      updateUserProfileData.emergencyEmail = 'janeDoe@test.co.uk';

      const errors = await validate(updateUserProfileData);
      expect(errors.length).toBeGreaterThan(0);
      expect(errors[0].constraints).toHaveProperty('isNotEmpty');
    });

    it('should fail validation for non-integer vehicleId', async () => {
      const updateUserProfileData = new UpdateUserProfileData();
      updateUserProfileData.firstName = 'John';
      updateUserProfileData.lastName = 'Doe';
      (updateUserProfileData as any).vehicleId = 'not-a-number';
      updateUserProfileData.universityId = 1;
      updateUserProfileData.emergencyFirstName = 'Jane';
      updateUserProfileData.emergencyLastName = 'Doe';
      updateUserProfileData.emergencyEmail = 'janeDoe@test.co.uk';

      const errors = await validate(updateUserProfileData);
      expect(errors.length).toBeGreaterThan(0);
      expect(errors[0].constraints).toHaveProperty('isInt');
    });

    it('should pass validation pipe with correct data', async () => {
      const updateUserProfileData = {
        firstName: 'John',
        lastName: 'Doe',
        vehicleId: 1,
        universityId: 1,
        emergencyFirstName: 'Jane',
        emergencyLastName: 'Doe',
        emergencyEmail: 'janeDoe@test.co.uk',
      };

      const result = await validateWithPipe(
        updateUserProfileData,
        UpdateUserProfileData,
      );
      expect(result).toBeInstanceOf(UpdateUserProfileData);
      expect(result).toEqual(updateUserProfileData);
    });

    it('should fail validation pipe with empty first name', async () => {
      const updateUserProfileData = {
        firstName: '',
        lastName: 'Doe',
        vehicleId: 1,
        universityId: 1,
        emergencyFirstName: 'Jane',
        emergencyLastName: 'Doe',
        emergencyEmail: 'janeDoe@test.co.uk',
      };

      const errors = await validateWithPipe(
        updateUserProfileData,
        UpdateUserProfileData,
      );
      expect(errors).toContain('first name cannot be empty');
    });

    it('should fail validation pipe with non-integer vehicleId', async () => {
      const updateUserProfileData = {
        firstName: 'John',
        lastName: 'Doe',
        vehicleId: 'not-a-number',
        universityId: 1,
        emergencyFirstName: 'Jane',
        emergencyLastName: 'Doe',
        emergencyEmail: 'janeDoe@test.co.uk',
      };

      const errors = await validateWithPipe(
        updateUserProfileData,
        UpdateUserProfileData,
      );
      expect(errors).toContain('ID must be of type int.');
    });
  });

  describe('UpdateProfileBody', () => {
    it('should validate a correct UpdateProfileBody', async () => {
      const updateProfileBody = new UpdateProfileBody();
      updateProfileBody.firstName = 'John';
      updateProfileBody.lastName = 'Doe';
      updateProfileBody.vehicleId = 1;
      updateProfileBody.universityId = 1;
      updateProfileBody.userId = '123e4567-e89b-12d3-a456-426614174000';
      updateProfileBody.emergencyFirstName = 'Jane';
      updateProfileBody.emergencyLastName = 'Doe';
      updateProfileBody.emergencyEmail = 'janeDoe@test.co.uk';

      const errors = await validate(updateProfileBody);
      expect(errors.length).toBe(0);
    });

    it('should fail validation for non-UUID userId', async () => {
      const updateProfileBody = new UpdateProfileBody();
      updateProfileBody.firstName = 'John';
      updateProfileBody.lastName = 'Doe';
      updateProfileBody.vehicleId = 1;
      updateProfileBody.universityId = 1;
      updateProfileBody.userId = 'not-a-uuid';
      updateProfileBody.emergencyFirstName = 'Jane';
      updateProfileBody.emergencyLastName = 'Doe';
      updateProfileBody.emergencyEmail = 'janeDoe@test.co.uk';

      const errors = await validate(updateProfileBody);
      expect(errors.length).toBeGreaterThan(0);
      expect(errors[0].constraints).toHaveProperty('isUuid');
    });
  });

  describe('UserProfileData', () => {
    it('should create a UserProfileData instance', () => {
      const userProfileData = new UserProfileData();
      expect(userProfileData).toBeInstanceOf(UserProfileData);
    });

    it('should set and get properties correctly', () => {
      const userProfileData = new UserProfileData();
      userProfileData.userId = '123e4567-e89b-12d3-a456-426614174000';
      userProfileData.firstName = 'John';
      userProfileData.lastName = 'Doe';
      userProfileData.vehicleId = 1;
      userProfileData.vehicles = [{ make: 'Toyota' }];
      userProfileData.universityId = 'uni-123';
      userProfileData.emergencyFirstName = 'Jane';
      userProfileData.emergencyLastName = 'Doe';
      userProfileData.emergencyEmail = 'janeDoe@test.co.uk';

      expect(userProfileData.userId).toBe(
        '123e4567-e89b-12d3-a456-426614174000',
      );
      expect(userProfileData.firstName).toBe('John');
      expect(userProfileData.lastName).toBe('Doe');
      expect(userProfileData.vehicleId).toBe(1);
      expect(userProfileData.vehicles).toHaveLength(1);
      expect(userProfileData.vehicles[0].make).toBe('Toyota');
      expect(userProfileData.universityId).toBe('uni-123');
      expect(userProfileData.emergencyFirstName).toBe('Jane');
      expect(userProfileData.emergencyLastName).toBe('Doe');
      expect(userProfileData.emergencyEmail).toBe('janeDoe@test.co.uk');
    });
  });

  describe('VehicleMake', () => {
    it('should create a VehicleMake instance', () => {
      const vehicleMake = new VehicleMake();
      expect(vehicleMake).toBeInstanceOf(VehicleMake);
    });

    it('should set and get make property correctly', () => {
      const vehicleMake = new VehicleMake();
      vehicleMake.make = 'Honda';
      expect(vehicleMake.make).toBe('Honda');
    });
  });
});
