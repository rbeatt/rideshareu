import { validate } from 'class-validator';
import {
  CreateFavouriteCommuteDto,
  DeleteFavouriteCommuteDto,
} from './favourite-commute.dto';

describe('FavouriteCommute DTOs', () => {
  describe('CreateFavouriteCommuteDto', () => {
    it('should validate a correct DTO', async () => {
      const dto = new CreateFavouriteCommuteDto();
      dto.userId = 'a1b2c3d4-e5f6-7890-abcd-ef1234567890';
      dto.commuteId = 100;
      const errors = await validate(dto);
      expect(errors.length).toBe(0);
    });

    it('should fail validation if userId is not a UUID', async () => {
      const dto = new CreateFavouriteCommuteDto();
      dto.userId = 'not-a-uuid';
      dto.commuteId = 100;
      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
    });

    it('should fail validation if commuteId is missing', async () => {
      const dto = new CreateFavouriteCommuteDto();
      dto.userId = 'a1b2c3d4-e5f6-7890-abcd-ef1234567890';
      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
    });
  });

  describe('DeleteFavouriteCommuteDto', () => {
    it('should validate a correct DeleteFavouriteCommuteDto', async () => {
      const dto = new DeleteFavouriteCommuteDto();
      dto.userId = 'a1b2c3d4-e5f6-7890-abcd-ef1234567890';
      dto.commuteId = 100;
      const errors = await validate(dto);
      expect(errors.length).toBe(0);
    });

    it('should fail validation if userId is not a UUID', async () => {
      const dto = new DeleteFavouriteCommuteDto();
      dto.userId = 'not-a-uuid';
      dto.commuteId = 100;
      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
    });

    it('should fail validation if commuteId is missing', async () => {
      const dto = new DeleteFavouriteCommuteDto();
      dto.userId = 'a1b2c3d4-e5f6-7890-abcd-ef1234567890';
      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
    });
  });
});
