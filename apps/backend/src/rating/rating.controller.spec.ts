import { HttpStatus } from '@nestjs/common';
import { RatingController } from './rating.controller';
import { RatingService } from './rating.service';

describe('RatingController', () => {
  let ratingController: RatingController;
  let ratingService: Partial<RatingService>;
  let res: any;

  beforeEach(() => {
    ratingService = {
      createRating: jest.fn(),
      getAverageRating: jest.fn(),
      ratingExists: jest.fn(),
    };

    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };

    ratingController = new RatingController(ratingService as RatingService);
  });

  describe('createRating', () => {
    it('should return status 201 and rating data on success', async () => {
      const dto = {
        userId: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
        commuteId: 100,
        rating: 4.5,
      };
      const data = [
        {
          rating_id: 1,
          user_id: dto.userId,
          commute_id: dto.commuteId,
          rating: dto.rating,
        },
      ];
      (ratingService.createRating as jest.Mock).mockResolvedValue(data);

      await ratingController.createRating(dto, res);

      expect(ratingService.createRating).toHaveBeenCalledWith(
        dto.userId,
        dto.commuteId,
        dto.rating,
      );
      expect(res.status).toHaveBeenCalledWith(HttpStatus.CREATED);
      expect(res.json).toHaveBeenCalledWith(data);
    });

    it('should return conflict if a rating already exists', async () => {
      const dto = {
        userId: 'uuid',
        commuteId: 100,
        rating: 4.5,
      };
      (ratingService.createRating as jest.Mock).mockRejectedValue(
        new Error('Rating already exists'),
      );

      await ratingController.createRating(dto, res);

      expect(ratingService.createRating).toHaveBeenCalledWith(
        dto.userId,
        dto.commuteId,
        dto.rating,
      );
      expect(res.status).toHaveBeenCalledWith(HttpStatus.CONFLICT);
      expect(res.json).toHaveBeenCalledWith({
        message: 'Rating already exists',
      });
    });
  });

  describe('getAverageRating', () => {
    it('should return status 200 and average rating', async () => {
      const userId = 'a1b2c3d4-e5f6-7890-abcd-ef1234567890';
      const avgRating = 4.2;
      (ratingService.getAverageRating as jest.Mock).mockResolvedValue(
        avgRating,
      );

      await ratingController.getAverageRating(userId, res);

      expect(ratingService.getAverageRating).toHaveBeenCalledWith(userId);
      expect(res.status).toHaveBeenCalledWith(HttpStatus.OK);
      expect(res.json).toHaveBeenCalledWith({ averageRating: avgRating });
    });
  });

  describe('ratingExists', () => {
    it('should return status 200 and exists true when a rating exists', async () => {
      const userId = 'a1b2c3d4-e5f6-7890-abcd-ef1234567890';
      const commuteId = 100;
      (ratingService.ratingExists as jest.Mock).mockResolvedValue(true);

      await ratingController.ratingExists(userId, commuteId, res);

      expect(ratingService.ratingExists).toHaveBeenCalledWith(
        userId,
        commuteId,
      );
      expect(res.status).toHaveBeenCalledWith(HttpStatus.OK);
      expect(res.json).toHaveBeenCalledWith({ exists: true });
    });

    it('should return status 200 and exists false when a rating does not exist', async () => {
      const userId = 'a1b2c3d4-e5f6-7890-abcd-ef1234567890';
      const commuteId = 100;
      (ratingService.ratingExists as jest.Mock).mockResolvedValue(false);

      await ratingController.ratingExists(userId, commuteId, res);

      expect(ratingService.ratingExists).toHaveBeenCalledWith(
        userId,
        commuteId,
      );
      expect(res.status).toHaveBeenCalledWith(HttpStatus.OK);
      expect(res.json).toHaveBeenCalledWith({ exists: false });
    });
  });
});
