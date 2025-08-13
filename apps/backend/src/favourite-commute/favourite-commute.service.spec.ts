import { HttpStatus } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { SupabaseProvider } from '../supabase/supabase.provider';
import { handleError } from '../utils/utils';
import { FavouriteCommuteService } from './favourite-commute.service';

jest.mock('../utils/utils', () => ({
  handleError: jest.fn((message, error, status?) => ({
    error: message,
    status: status || 400,
  })),
}));

describe('FavouriteCommuteService', () => {
  let service: FavouriteCommuteService;
  let supabaseProvider: Partial<SupabaseProvider>;
  let mockSupabase: any;

  beforeEach(async () => {
    mockSupabase = {
      from: jest.fn().mockReturnThis(),
      insert: jest.fn(),
      select: jest.fn().mockReturnThis(),
      eq: jest.fn().mockReturnThis(),
      maybeSingle: jest.fn(),
    };

    supabaseProvider = {
      getClient: jest.fn().mockReturnValue(mockSupabase),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        FavouriteCommuteService,
        { provide: SupabaseProvider, useValue: supabaseProvider },
      ],
    }).compile();

    service = module.get<FavouriteCommuteService>(FavouriteCommuteService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('addCommuteToFavourites', () => {
    it('should return error if the commute is already in favourites', async () => {
      jest.spyOn(service, 'isCommuteInFavourites').mockResolvedValue(true);

      const result = await service.addCommuteToFavourites('user1', 123);
      expect(result).toEqual({
        error: 'Unable to add commute: it is already in the user’s favourites.',
        status: HttpStatus.CONFLICT,
      });
      expect(handleError).toHaveBeenCalled();
    });

    it('should insert the commute and return data if it does not exist', async () => {
      jest.spyOn(service, 'isCommuteInFavourites').mockResolvedValue(false);

      const expectedData = [{ id: 1 }];
      mockSupabase.insert.mockResolvedValue({
        data: expectedData,
        error: null,
      });

      const result = await service.addCommuteToFavourites('user1', 123);
      expect(mockSupabase.from).toHaveBeenCalledWith('favourite_commutes');
      expect(mockSupabase.insert).toHaveBeenCalledWith({
        user_id: 'user1',
        commute_id: 123,
      });
      expect(result).toEqual(expectedData);
    });

    it('should return error if supabase insert returns an error', async () => {
      jest.spyOn(service, 'isCommuteInFavourites').mockResolvedValue(false);

      const dbError = new Error('db error');
      mockSupabase.insert.mockResolvedValue({ data: null, error: dbError });

      const result = await service.addCommuteToFavourites('user1', 123);
      expect(result).toEqual({
        error:
          'Failed to save the favourite commute: a database error occurred.',
        status: HttpStatus.BAD_REQUEST,
      });
      expect(handleError).toHaveBeenCalled();
    });

    it('should catch exceptions and return an error', async () => {
      jest
        .spyOn(service, 'isCommuteInFavourites')
        .mockRejectedValue(new Error('exception'));

      const result = await service.addCommuteToFavourites('user1', 123);
      expect(result).toEqual({
        error:
          'An unexpected error occurred while adding the commute to favourites.',
        status: HttpStatus.INTERNAL_SERVER_ERROR,
      });
      expect(handleError).toHaveBeenCalled();
    });
  });

  describe('getUserFavouriteCommutes', () => {
    it('should return an empty array if no data is found', async () => {
      mockSupabase.select.mockReturnValue({
        eq: jest.fn().mockReturnValue({ data: [] }),
      });

      const result = await service.getUserFavouriteCommutes('user1');
      expect(result).toEqual([]);
    });

    it('should return an array of favourite commute IDs when data is found', async () => {
      const favouriteRecords = [{ commute_id: 101 }, { commute_id: 102 }];
      mockSupabase.select.mockReturnValue({
        eq: jest.fn().mockReturnValue({ data: favouriteRecords, error: null }),
      });

      const result = await service.getUserFavouriteCommutes('user1');
      expect(result).toEqual([101, 102]);
    });

    it('should return error if supabase select returns an error', async () => {
      const dbError = new Error('db select error');
      mockSupabase.select.mockReturnValue({
        eq: jest.fn().mockReturnValue({ data: null, error: dbError }),
      });

      const result = await service.getUserFavouriteCommutes('user1');
      expect(result).toEqual({
        error: 'Error fetching favourite commutes for the user.',
        status: HttpStatus.BAD_REQUEST,
      });
      expect(handleError).toHaveBeenCalled();
    });

    it('should catch exceptions and return an error', async () => {
      mockSupabase.select.mockImplementation(() => {
        throw new Error('exception');
      });

      const result = await service.getUserFavouriteCommutes('user1');
      expect(result).toEqual({
        error: 'Unexpected error while fetching user favourite commutes.',
        status: HttpStatus.INTERNAL_SERVER_ERROR,
      });
      expect(handleError).toHaveBeenCalled();
    });
  });

  describe('isCommuteInFavourites', () => {
    it('should return true when a record is found', async () => {
      mockSupabase.maybeSingle.mockResolvedValue({
        data: { favourite_commute_id: 1 },
        error: null,
      });
      const result = await service.isCommuteInFavourites('user1', 123);
      expect(result).toBe(true);
    });

    it('should return error if supabase query returns an error', async () => {
      const dbError = new Error('db error');
      mockSupabase.maybeSingle.mockResolvedValue({
        data: null,
        error: dbError,
      });
      const result = await service.isCommuteInFavourites('user1', 123);
      expect(result).toEqual({
        error:
          'Failed to verify if the commute is in the user’s favourites due to a database error',
        status: HttpStatus.BAD_REQUEST,
      });
      expect(handleError).toHaveBeenCalled();
    });

    it('should catch exceptions and return an error', async () => {
      mockSupabase.maybeSingle.mockImplementation(() => {
        throw new Error('exception');
      });
      const result = await service.isCommuteInFavourites('user1', 123);
      expect(result).toEqual({
        error:
          'An unexpected error occurred while checking the favourite status of the commute.',
        status: HttpStatus.INTERNAL_SERVER_ERROR,
      });
      expect(handleError).toHaveBeenCalled();
    });
  });

  describe('deleteFavouriteCommute', () => {
    it('should delete a favourite commute successfully', async () => {
      const expectedData = [{ id: 1 }];
      const chain = {
        delete: jest.fn(() => chain),
        eq: jest.fn(() => chain),
        then: jest.fn((resolve) =>
          resolve({ data: expectedData, error: null }),
        ),
      };
      mockSupabase.from.mockReturnValue(chain);

      const result = await service.deleteFavouriteCommute('user1', 123);

      expect(mockSupabase.from).toHaveBeenCalledWith('favourite_commutes');
      expect(chain.eq).toHaveBeenCalledWith('user_id', 'user1');
      expect(chain.eq).toHaveBeenCalledWith('commute_id', 123);
      expect(result).toEqual(expectedData);
    });

    it('should return error if deletion fails', async () => {
      const dbError = new Error('Deletion error');
      mockSupabase.delete = jest.fn().mockReturnThis();
      mockSupabase.eq = jest.fn().mockReturnThis();
      mockSupabase.delete.mockResolvedValue({ data: null, error: dbError });

      const result = await service.deleteFavouriteCommute('user1', 123);
      expect(result).toEqual({
        error:
          'An unexpected error occurred while deleting the favourite commute.',
        status: HttpStatus.INTERNAL_SERVER_ERROR,
      });
      expect(handleError).toHaveBeenCalled();
    });

    it('should catch exceptions and return an error', async () => {
      mockSupabase.delete = jest.fn().mockImplementation(() => {
        throw new Error('exception');
      });
      const result = await service.deleteFavouriteCommute('user1', 123);
      expect(result).toEqual({
        error:
          'An unexpected error occurred while deleting the favourite commute.',
        status: HttpStatus.INTERNAL_SERVER_ERROR,
      });
      expect(handleError).toHaveBeenCalled();
    });
  });
});
