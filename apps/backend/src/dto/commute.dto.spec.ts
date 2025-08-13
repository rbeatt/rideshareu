import { validate } from 'class-validator';
import { validateWithPipe } from '../../test/utils';
import {
  CommuteCreate,
  CommuteData,
  CommuteStatus,
  CommuteUpdate,
  RecurringDays,
  TransportMode,
} from './commute.dto';

describe('Commute DTOs', () => {
  describe('CommuteData', () => {
    it('should create a CommuteData instance', () => {
      const commuteData = new CommuteData();
      expect(commuteData).toBeInstanceOf(CommuteData);
    });

    it('should set and get properties correctly', () => {
      const commuteData = new CommuteData();
      commuteData.commuteId = 1;
      commuteData.userId = 'user-123';
      commuteData.startLocationId = 1;
      commuteData.transportMode = TransportMode.CAR;
      commuteData.availableSeats = 4;
      commuteData.departureDateTime = '2023-05-02T09:00:00Z';
      commuteData.commuteStatus = CommuteStatus.IN_PROGRESS;
      commuteData.vehicleId = 1;
      commuteData.description = 'Morning commute';
      commuteData.universityId = 1;

      expect(commuteData.commuteId).toBe(1);
      expect(commuteData.userId).toBe('user-123');
      expect(commuteData.startLocationId).toBe(1);
      expect(commuteData.transportMode).toBe(TransportMode.CAR);
      expect(commuteData.availableSeats).toBe(4);
      expect(commuteData.departureDateTime).toBe('2023-05-02T09:00:00Z');
      expect(commuteData.commuteStatus).toBe(CommuteStatus.IN_PROGRESS);
      expect(commuteData.vehicleId).toBe(1);
      expect(commuteData.description).toBe('Morning commute');
      expect(commuteData.universityId).toBe(1);
    });
  });

  describe('CommuteCreate', () => {
    it('should pass validation pipe with correct data', async () => {
      const commuteCreate = {
        userId: 'user-123',
        startLocationId: 1,
        transportMode: TransportMode.CAR,
        availableSeats: 4,
        maxSeats: 4,
        departureDateTime: '2023-05-02T09:00:00Z',
        commuteStatus: CommuteStatus.IN_PROGRESS,
        vehicleId: 1,
        description: 'Morning commute',
        universityId: 1,
        recurringDays: [RecurringDays.TUE, RecurringDays.THU],
      };

      const result = await validateWithPipe(commuteCreate, CommuteCreate);
      expect(result).toBeInstanceOf(CommuteCreate);
      expect(result).toEqual(commuteCreate);
    });

    it('should fail validation pipe with invalid transport mode', async () => {
      const commuteCreate = {
        userId: 'user-123',
        startLocationId: 1,
        transportMode: 'Invalid',
        availableSeats: 4,
        maxSeats: 4,
        departureDateTime: '2023-05-02T09:00:00Z',
        commuteStatus: CommuteStatus.IN_PROGRESS,
        vehicleId: 1,
        universityId: 1,
        recurringDays: [RecurringDays.TUE, RecurringDays.THU],
      };

      const errors = await validateWithPipe(commuteCreate, CommuteCreate);
      expect(errors).toContain(
        'transportMode must be one of the following values: Car, Cycling, Public Transport, Walking',
      );
    });

    it('should fail validation pipe with negative available seats', async () => {
      const commuteCreate = {
        userId: 'user-123',
        startLocationId: 1,
        transportMode: TransportMode.CAR,
        availableSeats: -1,
        maxSeats: -1,
        departureDateTime: '2023-05-02T09:00:00Z',
        commuteStatus: CommuteStatus.IN_PROGRESS,
        vehicleId: 1,
        universityId: 1,
        recurringDays: [RecurringDays.TUE, RecurringDays.THU],
      };

      const errors = await validateWithPipe(commuteCreate, CommuteCreate);
      expect(errors).toContain('availableSeats must not be less than 1');
    });

    it('should validate a correct CommuteCreate', async () => {
      const commuteCreate = new CommuteCreate();
      commuteCreate.userId = 'a06169ee-4aaa-419a-aaf8-3fa09162b92c';
      commuteCreate.startLocationId = 1;
      commuteCreate.transportMode = TransportMode.CAR;
      commuteCreate.availableSeats = 4;
      commuteCreate.maxSeats = 4;
      commuteCreate.departureDateTime = '2023-05-02T09:00:00Z';
      commuteCreate.commuteStatus = CommuteStatus.IN_PROGRESS;
      commuteCreate.vehicleId = 1;
      commuteCreate.description = 'Morning commute';
      commuteCreate.universityId = 1;
      commuteCreate.recurringDays = [RecurringDays.TUE, RecurringDays.THU];

      const errors = await validate(commuteCreate);
      expect(errors.length).toBe(0);
    });

    it('should fail validation for invalid transport mode', async () => {
      const commuteCreate = new CommuteCreate();
      commuteCreate.userId = 'user-123';
      commuteCreate.startLocationId = 1;
      commuteCreate.transportMode = 'Invalid' as any;
      commuteCreate.availableSeats = 4;
      commuteCreate.maxSeats = 4;
      commuteCreate.departureDateTime = '2023-05-02T09:00:00Z';
      commuteCreate.commuteStatus = CommuteStatus.IN_PROGRESS;
      commuteCreate.vehicleId = 1;
      commuteCreate.universityId = 1;
      commuteCreate.recurringDays = [RecurringDays.TUE, RecurringDays.THU];

      const errors = await validate(commuteCreate);
      expect(errors.length).toBeGreaterThan(0);
      expect(errors[0].constraints).toHaveProperty('isEnum');
    });

    it('should fail validation for negative available seats', async () => {
      const commuteCreate = new CommuteCreate();
      commuteCreate.userId = 'user-123';
      commuteCreate.startLocationId = 1;
      commuteCreate.transportMode = TransportMode.CAR;
      commuteCreate.availableSeats = -1;
      commuteCreate.maxSeats = -4;
      commuteCreate.departureDateTime = '2023-05-02T09:00:00Z';
      commuteCreate.commuteStatus = CommuteStatus.IN_PROGRESS;
      commuteCreate.vehicleId = 1;
      commuteCreate.universityId = 1;
      commuteCreate.recurringDays = [RecurringDays.TUE, RecurringDays.THU];

      const errors = await validate(commuteCreate);
      expect(errors.length).toBeGreaterThan(0);
      expect(errors[0].constraints).toHaveProperty('min');
    });
  });

  describe('CommuteUpdate', () => {
    it('should validate a correct partial CommuteUpdate', async () => {
      const commuteUpdate = new CommuteUpdate();
      commuteUpdate.transportMode = TransportMode.CYCLING;
      commuteUpdate.availableSeats = 2;
      commuteUpdate.maxSeats = 4;

      const errors = await validate(commuteUpdate);
      expect(errors.length).toBe(0);
    });

    it('should fail validation for invalid commute status', async () => {
      const commuteUpdate = new CommuteUpdate();
      commuteUpdate.commuteStatus = 'Invalid' as any;

      const errors = await validate(commuteUpdate);
      expect(errors.length).toBeGreaterThan(0);
      expect(errors[0].constraints).toHaveProperty('isEnum');
    });
  });
});
