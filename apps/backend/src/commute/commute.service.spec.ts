import { Test, TestingModule } from '@nestjs/testing';
import { SupabaseClient } from '@supabase/supabase-js';
import {
  CommuteCreate,
  CommuteData,
  CommuteStatus,
  RecurringDays,
  TransportMode,
} from '../dto/commute.dto';
import { CommuteDetails, Transmission } from '../dto/commutecombined.dto';
import { JoinRequestStatus } from '../dto/join-request.dto';
import { SupabaseProvider } from '../supabase/supabase.provider';
import * as utils from '../utils/utils';
import { CommuteService } from './commute.service';

describe('CommuteService', () => {
  let service: CommuteService;
  let mockSupabase: any;

  const mockCommuteData: CommuteData = {
    commuteId: 1,
    userId: '1',
    startLocationId: 1,
    transportMode: TransportMode.CAR,
    availableSeats: 3,
    maxSeats: 3,
    departureDateTime: '2023-12-01T10:00:00Z',
    commuteStatus: CommuteStatus.IN_PROGRESS,
    vehicleId: 1,
    universityId: 1,
    createdAt: '2023-12-01T10:00:00Z',
    recurringDays: [RecurringDays.MON],
  };

  const mockCommuteSupabase = {
    commute_id: 1,
    user_id: '1',
    start_location_id: 1,
    transport_mode: TransportMode.CAR,
    available_seats: 3,
    max_seats: 3,
    departure_date_time: '2023-12-01T10:00:00Z',
    commute_status: CommuteStatus.IN_PROGRESS,
    vehicle_id: 1,
    university_id: 1,
    created_at: '2023-12-01T10:00:00Z',
    recurring_days: [RecurringDays.MON],
  };

  const mockCommuteDataCreate: CommuteCreate = {
    userId: '2',
    startLocationId: 1,
    transportMode: TransportMode.CAR,
    availableSeats: 3,
    maxSeats: 3,
    departureDateTime: '2023-12-01T10:00:00Z',
    commuteStatus: CommuteStatus.IN_PROGRESS,
    vehicleId: 1,
    universityId: 1,
    recurringDays: [RecurringDays.MON],
  };

  const mockCommuteDetails: CommuteDetails = {
    commuteId: 1,
    createdAt: '2023-12-01T10:00:00Z',
    cost: { costPerPerson: 2 },
    userProfile: {
      userId: '1',
      firstName: 'John',
      lastName: 'Doe',
      avatar: 'test',
    },
    startLocation: { locationId: 1, locationName: 'Point A' },
    transportMode: TransportMode.CAR,
    availableSeats: 3,
    maxSeats: 3,
    departureDateTime: '2023-12-01T10:00:00Z',
    commuteStatus: CommuteStatus.IN_PROGRESS,
    description: 'Test commute',
    vehicle: {
      vehicleId: 1,
      make: 'Toyota',
      model: 'Corolla',
      description: 'Compact car',
      transmission: Transmission.MANUAL,
      engineCapacity: 1600,
    },
    universities: { universityId: 1, universityName: 'Test University' },
    recurringDays: [RecurringDays.MON],
  };

  const supabaseData = {
    commute_id: 1,
    created_at: '2023-12-01T10:00:00Z',
    commute_costs: { cost_per_person: 2 },
    user_profiles: { user_id: '1', first_name: 'John', last_name: 'Doe' },
    start_locations: { location_id: 1, location_name: 'Point A' },
    transport_mode: TransportMode.CAR,
    available_seats: 3,
    max_seats: 3,
    departure_date_time: '2023-12-01T10:00:00Z',
    commute_status: CommuteStatus.IN_PROGRESS,
    description: 'Test commute',
    owner_name: 'John Doe',
    vehicles: {
      vehicle_id: 1,
      make: 'Toyota',
      model: 'Corolla',
      description: 'Compact car',
      transmission: Transmission.MANUAL,
      engine_capacity: 1600,
    },
    universities: { university_id: 1, university_name: 'Test University' },
    recurring_days: [RecurringDays.MON],
  };

  beforeEach(async () => {
    mockSupabase = {
      from: jest.fn().mockReturnThis(),
      select: jest.fn().mockReturnThis(),
      insert: jest.fn().mockReturnThis(),
      update: jest.fn().mockReturnThis(),
      delete: jest.fn().mockReturnThis(),
      lt: jest.fn().mockReturnThis(),
      eq: jest.fn().mockReturnThis(),
      gt: jest.fn().mockReturnThis(),
      match: jest.fn().mockReturnThis(),
      or: jest.fn().mockReturnThis(),
      in: jest.fn().mockReturnThis(),
      single: jest.fn().mockResolvedValue({ data: null, error: null }),
      storage: {
        from: jest.fn().mockReturnThis(),
        getPublicUrl: jest.fn(),
      },
    };

    const mockSupabaseProvider = {
      getClient: () => mockSupabase,
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CommuteService,
        { provide: SupabaseProvider, useValue: mockSupabaseProvider },
      ],
    }).compile();

    service = module.get<CommuteService>(CommuteService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('createCommute', () => {
    it('should create a commute successfully', async () => {
      const mockCommuteDataCreate: CommuteCreate = {
        commuteStatus: CommuteStatus.IN_PROGRESS,
        userId: '1',
        transportMode: TransportMode.CAR,
        availableSeats: 3,
        maxSeats: 3,
        departureDateTime: '2025-02-01T08:30:00Z',
        description: 'Daily commute to the university',
        recurringDays: [RecurringDays.MON],
        startLocationId: 10,
        universityId: 15,
        vehicleId: 202,
      };

      const mockCommuteDataResponse = {
        commute_id: 1,
        created_at: '2025-01-28T10:00:00Z',
        transport_mode: 'Car',
        available_seats: 3,
        max_seats: 3,
        departure_date_time: '2025-02-01T08:30:00Z',
        commute_status: 'In Progress',
        description: 'Daily commute to the university',
        recurring_days: ['Mon'],
        start_locations: {
          location_id: 10,
          location_name: 'Belfast',
          coordinates: '54.597,-5.93',
        },
        universities: {
          university_id: 15,
          university_name: 'Queen’s University Belfast',
          coordinates: '54.597,-5.93',
        },
        vehicles: {
          vehicle_id: 202,
          make: 'Honda',
          model: 'Civic',
          description: 'Fuel-efficient sedan',
          transmission: 'AUTOMATIC',
          engine_capacity: 1800,
          fuel_costs: {
            fuel_cost_id: 501,
            rate_per_mile: 1.5,
          },
        },
      };

      const expectedData = {
        commuteId: 1,
        createdAt: '2025-01-28T10:00:00Z',
        transportMode: TransportMode.CAR,
        availableSeats: 3,
        maxSeats: 3,
        departureDateTime: '2025-02-01T08:30:00Z',
        commuteStatus: CommuteStatus.IN_PROGRESS,
        description: 'Daily commute to the university',
        recurringDays: [RecurringDays.MON],
        startLocation: {
          locationId: 10,
          locationName: 'Belfast',
          coordinates: '54.597,-5.93',
        },
        universities: {
          universityId: 15,
          universityName: 'Queen’s University Belfast',
          coordinates: '54.597,-5.93',
        },
        vehicle: {
          vehicleId: 202,
          make: 'Honda',
          model: 'Civic',
          description: 'Fuel-efficient sedan',
          transmission: 'AUTOMATIC',
          engineCapacity: 1800,
          fuelCost: {
            fuelCostId: 501,
            ratePerMile: 1.5,
          },
        },
      };

      mockSupabase.from.mockReturnThis();
      mockSupabase.insert.mockReturnThis();
      mockSupabase.select.mockReturnThis();
      mockSupabase.single.mockResolvedValue({
        data: mockCommuteDataResponse,
        error: null,
      });

      const result = await service.createCommute(mockCommuteDataCreate);
      expect(result).toEqual(expectedData);
      expect(mockSupabase.from).toHaveBeenCalledWith('commutes');
      expect(mockSupabase.insert).toHaveBeenCalledWith([
        utils.toSnakeCase(mockCommuteDataCreate),
      ]);
      expect(mockSupabase.select).toHaveBeenCalled();
      expect(mockSupabase.single).toHaveBeenCalled();
    });

    it('should throw an exception if commute creation fails', async () => {
      mockSupabase.single.mockResolvedValue({
        data: null,
        error: { message: 'Creation failed' },
      });

      await expect(
        service.createCommute(mockCommuteDataCreate),
      ).rejects.toThrow(
        'Error creating commute with error: undefined: Creation failed',
      );
    });
  });

  describe('getCommuteById', () => {
    it('should retrieve a commute by ID successfully', async () => {
      mockSupabase.single.mockResolvedValue({
        data: mockCommuteSupabase,
        error: null,
      });

      const result = await service.getCommuteById(1);
      expect(result).toEqual(mockCommuteData);
      expect(mockSupabase.from).toHaveBeenCalledWith('commutes');
      expect(mockSupabase.select).toHaveBeenCalledWith('*');
      expect(mockSupabase.eq).toHaveBeenCalledWith('commute_id', 1);
      expect(mockSupabase.single).toHaveBeenCalled();
    });

    it('should throw an exception if commute is not found', async () => {
      mockSupabase.single.mockResolvedValue({
        data: null,
        error: null,
      });

      await expect(service.getCommuteById(1)).rejects.toThrow(
        'Commute not found',
      );
    });
  });

  describe('getCommutesCombined', () => {
    it('should retrieve all combined commutes successfully', async () => {
      mockSupabase.gt.mockResolvedValue({
        data: [supabaseData],
        error: null,
      });

      const mapAvatarsToCommutesSpy = jest
        .spyOn(utils, 'mapAvatarsToCommutes')
        .mockImplementation(mapAvatarsToCommutes);

      const result = await service.getCommutesCombined();
      expect(result).toEqual([mockCommuteDetails]);
      expect(mockSupabase.from).toHaveBeenCalledWith('commutes');
      expect(mockSupabase.select).toHaveBeenCalled();
      expect(mockSupabase.eq).toHaveBeenCalledWith(
        'commute_status',
        'Not Started',
      );
      expect(mockSupabase.gt).toHaveBeenCalled();

      mapAvatarsToCommutesSpy.mockRestore();
    });

    it('should throw an exception if combined commutes retrieval fails', async () => {
      mockSupabase.gt.mockResolvedValue({
        data: null,
        error: { message: 'Retrieval failed' },
      });

      await expect(service.getCommutesCombined()).rejects.toThrow(
        'Error fetching commutes',
      );
    });
  });

  describe('updateCommute', () => {
    it('should update a commute successfully', async () => {
      mockSupabase.eq.mockResolvedValue({
        data: [mockCommuteData],
        error: null,
      });

      const result = await service.updateCommute(1, {
        commuteStatus: CommuteStatus.COMPLETED,
      });
      expect(result).toEqual([mockCommuteData]);
      expect(mockSupabase.from).toHaveBeenCalledWith('commutes');
      expect(mockSupabase.update).toHaveBeenCalledWith({
        commute_status: 'Completed',
      });
      expect(mockSupabase.eq).toHaveBeenCalledWith('commute_id', 1);
    });

    it('should return null if commute is not found', async () => {
      mockSupabase.eq.mockResolvedValue({
        data: null,
        error: null,
      });

      const result = await service.updateCommute(1, {
        commuteStatus: CommuteStatus.COMPLETED,
      });
      expect(result).toBeNull();
    });

    it('should throw an exception if commute update fails', async () => {
      mockSupabase.eq.mockResolvedValue({
        data: null,
        error: { message: 'Update failed' },
      });

      await expect(
        service.updateCommute(1, { commuteStatus: CommuteStatus.COMPLETED }),
      ).rejects.toThrow('Commute update failed');
    });
  });

  describe('getUserCommutes', () => {
    it('should retrieve user commutes successfully', async () => {
      mockSupabase.eq.mockResolvedValue({
        data: [mockCommuteData],
        error: null,
      });

      const result = await service.getUserCommutes('1');
      expect(result).toEqual([mockCommuteData]);
      expect(mockSupabase.from).toHaveBeenCalledWith('commutes');
      expect(mockSupabase.select).toHaveBeenCalledWith('*');
      expect(mockSupabase.eq).toHaveBeenCalledWith('user_id', '1');
    });

    it('should throw an exception if user commutes retrieval fails', async () => {
      mockSupabase.eq.mockResolvedValue({
        data: null,
        error: { message: 'Retrieval failed' },
      });

      await expect(service.getUserCommutes('1')).rejects.toThrow(
        'Failed to retrieve user commutes',
      );
    });
  });

  describe('getUserCommutesCombinedById', () => {
    it('should retrieve combined user commutes successfully', async () => {
      mockSupabase.match.mockResolvedValue({
        data: [supabaseData],
        error: null,
      });

      const mapAvatarsToCommutesSpy = jest
        .spyOn(utils, 'mapAvatarsToCommutes')
        .mockImplementation(mapAvatarsToCommutes);

      const result = await service.getUserCommutesCombinedById('1');
      expect(result).toEqual([mockCommuteDetails]);
      expect(mockSupabase.from).toHaveBeenCalledWith('commutes');
      expect(mockSupabase.select).toHaveBeenCalled();
      expect(mockSupabase.match).toHaveBeenCalledWith({
        user_id: '1',
        commute_status: 'Not Started',
      });
      expect(mockSupabase.gt).toHaveBeenCalled();

      mapAvatarsToCommutesSpy.mockRestore();
    });

    it('should throw an exception if combined user commutes retrieval fails', async () => {
      mockSupabase.match.mockResolvedValue({
        data: null,
        error: { message: 'Retrieval failed', status: 500 },
      });

      await expect(service.getUserCommutesCombinedById('1')).rejects.toThrow(
        'Error fetching user commutes',
      );
    });

    it('should throw an exception if no commutes are found for the user', async () => {
      mockSupabase.match.mockResolvedValue({
        data: [],
        error: null,
      });

      await expect(service.getUserCommutesCombinedById('1')).rejects.toThrow(
        'No commutes found for user',
      );
    });
  });

  describe('getCommuteHistory', () => {
    it('should retrieve combined user commutes successfully', async () => {
      mockSupabase.match.mockResolvedValue({
        data: [{ commute_id: '1', user_id: '1', request_status: 'Approved' }],
        error: null,
      });

      mockSupabase.or.mockResolvedValue({
        data: [supabaseData],
        error: null,
      });

      const mapAvatarsToCommutesSpy = jest
        .spyOn(utils, 'mapAvatarsToCommutes')
        .mockImplementation(mapAvatarsToCommutes);

      const result = await service.getCommuteHistory('1');
      expect(result).toEqual([mockCommuteDetails]);
      expect(mockSupabase.match).toHaveBeenCalledWith({
        user_id: '1',
        request_status: 'Approved',
      });
      expect(mockSupabase.or).toHaveBeenCalledWith(
        `user_id.eq.1, commute_id.in.(1)`,
      );

      mapAvatarsToCommutesSpy.mockRestore();
    });

    it('should throw an exception if combined user commutes retrieval fails', async () => {
      mockSupabase.match.mockResolvedValue({
        data: null,
        error: { message: 'Retrieval failed', status: 500 },
      });

      await expect(service.getCommuteHistory('1')).rejects.toThrow(
        'Error fetching commute history',
      );
    });

    it('should return empty if no commutes are found for the user', async () => {
      mockSupabase.match.mockResolvedValue({
        data: [],
        error: null,
      });

      mockSupabase.or.mockResolvedValue({
        data: [],
        error: null,
      });

      const result = await service.getCommuteHistory('1');
      expect(result).toEqual([]);
    });
  });
  describe('completeCommutes', () => {
    const fixedToday = '2025-01-01T00:00:00.000Z';

    beforeAll(() => {
      jest.useFakeTimers();
      jest.setSystemTime(new Date(fixedToday));
    });

    afterAll(() => {
      jest.useRealTimers();
    });

    it('should update commutes with status COMPLETED', async () => {
      const updateData = { commute_status: CommuteStatus.COMPLETED };

      mockSupabase.eq.mockResolvedValue({
        data: [mockCommuteData],
        error: null,
      });

      await service.completeCommutes();
      expect(mockSupabase.from).toHaveBeenCalledWith('commutes');
      expect(mockSupabase.update).toHaveBeenCalledWith(updateData);
      expect(mockSupabase.lt).toHaveBeenCalledWith(
        'departure_date_time',
        fixedToday,
      );
      expect(mockSupabase.eq).toHaveBeenCalledWith(
        'commute_status',
        'Not Started',
      );
    });
    it('should handle error if updating commutes fails', async () => {
      mockSupabase.eq.mockResolvedValue({
        data: null,
        error: { message: 'Update failed' },
      });

      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();

      try {
        await service.completeCommutes();
      } catch (err) {
        expect(err.message).toContain(
          'Error fetching user commutes with error: Update failed',
        );
      }

      expect(consoleErrorSpy).toHaveBeenCalledWith(
        'Error fetching user commutes with error: Update failed',
      );

      consoleErrorSpy.mockRestore();
    });
  });

  describe('cancelCommute', () => {
    it('should cancel a commute successfully', async () => {
      mockSupabase.eq.mockResolvedValue({
        data: [mockCommuteData],
        error: null,
      });

      await service.cancelCommute(1);
      expect(mockSupabase.from).toHaveBeenCalledWith('commutes');
      expect(mockSupabase.update).toHaveBeenCalledWith({
        commute_status: CommuteStatus.CANCELLED,
      });
      expect(mockSupabase.eq).toHaveBeenCalledWith('commute_id', 1);
    });

    it('should return null if commute is not found', async () => {
      mockSupabase.eq.mockResolvedValue({
        data: null,
        error: null,
      });

      const result = await service.cancelCommute(1);
      expect(result).toBeNull();
    });

    it('should throw an exception if commute cancellation fails', async () => {
      mockSupabase.eq.mockResolvedValue({
        data: null,
        error: { message: 'Cancellation failed', status: 500 },
      });

      await expect(service.cancelCommute(1)).rejects.toThrow(
        'Commute deletion failed with error: undefined: Cancellation failed',
      );
    });
  });

  describe('joinedCommute', () => {
    it('should retrieve joined commutes successfully', async () => {
      mockSupabase.match.mockResolvedValue({
        data: [
          {
            commute_id: 1,
            user_id: '2',
            request_status: JoinRequestStatus.APPROVED,
          },
        ],
        error: null,
      });

      mockSupabase.in.mockResolvedValue({
        data: [supabaseData],
        error: null,
      });

      const mapAvatarsToCommutesSpy = jest
        .spyOn(utils, 'mapAvatarsToCommutes')
        .mockImplementation(mapAvatarsToCommutes);

      const result = await service.getJoinedCommutes('2');
      expect(result).toEqual([mockCommuteDetails]);
      expect(mockSupabase.match).toHaveBeenCalledWith({
        user_id: '2',
        request_status: 'Approved',
      });
      expect(mockSupabase.eq).toHaveBeenCalledWith(
        'commute_status',
        CommuteStatus.NOT_STARTED,
      );
      expect(mockSupabase.in).toHaveBeenCalledWith('commute_id', [1]);

      mapAvatarsToCommutesSpy.mockRestore();
    });

    it('should throw an exception if joined commutes retrieval fails', async () => {
      mockSupabase.match.mockResolvedValue({
        data: null,
        error: { message: 'Retrieval failed', status: 500 },
      });

      await expect(service.getJoinedCommutes('2')).rejects.toThrow(
        'Error fetching commute history with error: undefined: Retrieval failed',
      );
    });

    it('should return empty if no joined commutes are found for the user', async () => {
      mockSupabase.match.mockResolvedValue({
        data: [],
        error: null,
      });

      mockSupabase.or.mockResolvedValue({
        data: [],
        error: null,
      });

      await expect(service.getJoinedCommutes('2')).rejects.toThrow(
        'No commutes found for user',
      );
    });
  });

  describe('isCommuteInStatus', () => {
    it('should return true when the commute status matches the expected status', async () => {
      const mockCommuteDataForTest: CommuteData = {
        commuteId: 1,
        userId: '1',
        startLocationId: 1,
        transportMode: TransportMode.CAR,
        availableSeats: 3,
        maxSeats: 3,
        departureDateTime: '2023-12-01T10:00:00Z',
        commuteStatus: CommuteStatus.NOT_STARTED,
        vehicleId: 1,
        universityId: 1,
        createdAt: '2023-12-01T10:00:00Z',
        recurringDays: [RecurringDays.MON],
      };

      jest
        .spyOn(service, 'getCommuteById')
        .mockResolvedValueOnce(mockCommuteDataForTest);
      const result = await service.isCommuteInStatus(
        1,
        CommuteStatus.NOT_STARTED,
      );
      expect(result).toBe(true);
    });

    it('should return false when the commute status does not match the expected status', async () => {
      const mockCommuteDataForTest: CommuteData = {
        commuteId: 1,
        userId: '1',
        startLocationId: 1,
        transportMode: TransportMode.CAR,
        availableSeats: 3,
        maxSeats: 3,
        departureDateTime: '2023-12-01T10:00:00Z',
        commuteStatus: CommuteStatus.IN_PROGRESS,
        vehicleId: 1,
        universityId: 1,
        createdAt: '2023-12-01T10:00:00Z',
        recurringDays: [RecurringDays.MON],
      };

      jest
        .spyOn(service, 'getCommuteById')
        .mockResolvedValueOnce(mockCommuteDataForTest);
      const result = await service.isCommuteInStatus(
        1,
        CommuteStatus.NOT_STARTED,
      );
      expect(result).toBe(false);
    });
  });
});

async function mapAvatarsToCommutes(
  supabase: SupabaseClient,
  commutes: CommuteDetails[],
): Promise<CommuteDetails[]> {
  const avatarPromises = commutes.map(async (commute) => {
    const userId = commute.userProfile?.userId;
    if (userId) {
      const avatarUrl = 'test';
      if (commute.userProfile) {
        commute.userProfile.avatar = avatarUrl;
      }
    }
    return commute;
  });

  return Promise.all(avatarPromises);
}
