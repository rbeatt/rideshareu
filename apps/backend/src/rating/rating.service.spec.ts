import { SupabaseProvider } from '../supabase/supabase.provider';
import { RatingService } from './rating.service';

describe('RatingService', () => {
  let ratingService: RatingService;
  let mockSupabase: any;
  let mockSupabaseProvider: Partial<SupabaseProvider>;

  beforeEach(() => {
    mockSupabase = {
      from: jest.fn().mockReturnValue({
        insert: jest.fn(),
      }),
      rpc: jest.fn(),
    };

    mockSupabaseProvider = {
      getClient: () => mockSupabase,
    };

    ratingService = new RatingService(mockSupabaseProvider as SupabaseProvider);
  });

  describe('createRating', () => {
    it('should create a rating and return data when no rating exists', async () => {
      jest.spyOn(ratingService, 'ratingExists').mockResolvedValue(false);
      const data = [
        { rating_id: 1, user_id: 'uuid', commute_id: 100, rating: 4 },
      ];
      mockSupabase.from.mockReturnValueOnce({
        insert: jest.fn().mockResolvedValue({ data, error: null }),
      });
      const result = await ratingService.createRating('uuid', 100, 4);
      expect(result).toEqual(data);
    });

    it('should not create a rating if one already exists', async () => {
      jest.spyOn(ratingService, 'ratingExists').mockResolvedValue(true);
      await expect(ratingService.createRating('uuid', 100, 4)).rejects.toThrow(
        'Rating already exists',
      );
    });

    it('should handle errors when creating a rating', async () => {
      jest.spyOn(ratingService, 'ratingExists').mockResolvedValue(false);
      const errorObj = new Error('Insert error');
      mockSupabase.from.mockReturnValueOnce({
        insert: jest.fn().mockResolvedValue({ data: null, error: errorObj }),
      });
      await expect(
        ratingService.createRating('uuid', 100, 4),
      ).rejects.toThrow();
    });
  });

  describe('getAverageRating', () => {
    it('should return average rating', async () => {
      mockSupabase.rpc.mockResolvedValue({ data: 4.2, error: null });
      const avg = await ratingService.getAverageRating('uuid');
      expect(avg).toEqual(4.2);
      expect(mockSupabase.rpc).toHaveBeenCalledWith('get_average_rating', {
        _user_id: 'uuid',
      });
    });

    it('should handle errors when retrieving average rating', async () => {
      const errorObj = new Error('RPC error');
      mockSupabase.rpc.mockResolvedValue({ data: null, error: errorObj });
      await expect(ratingService.getAverageRating('uuid')).rejects.toThrow();
    });
  });

  describe('ratingExists', () => {
    it('should return true if a rating exists', async () => {
      const fakeData = { rating_id: 1 };
      mockSupabase.from.mockReturnValueOnce({
        select: jest.fn().mockReturnValue({
          eq: jest.fn().mockReturnValue({
            eq: jest.fn().mockReturnValue({
              maybeSingle: jest
                .fn()
                .mockResolvedValue({ data: fakeData, error: null }),
            }),
          }),
        }),
      });
      const exists = await ratingService.ratingExists('uuid', 100);
      expect(exists).toBe(true);
    });

    it('should return false if no rating exists', async () => {
      mockSupabase.from.mockReturnValueOnce({
        select: jest.fn().mockReturnValue({
          eq: jest.fn().mockReturnValue({
            eq: jest.fn().mockReturnValue({
              maybeSingle: jest
                .fn()
                .mockResolvedValue({ data: null, error: null }),
            }),
          }),
        }),
      });
      const exists = await ratingService.ratingExists('uuid', 100);
      expect(exists).toBe(false);
    });

    it('should handle errors when checking rating existence', async () => {
      const errorObj = new Error('Select error');
      mockSupabase.from.mockReturnValueOnce({
        select: jest.fn().mockReturnValue({
          eq: jest.fn().mockReturnValue({
            eq: jest.fn().mockReturnValue({
              maybeSingle: jest
                .fn()
                .mockResolvedValue({ data: null, error: errorObj }),
            }),
          }),
        }),
      });
      await expect(ratingService.ratingExists('uuid', 100)).rejects.toThrow();
    });
  });
});
