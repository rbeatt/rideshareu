import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import {
  AverageRatingResponseDto,
  CreateRatingDto,
  RatingExistsResponseDto,
} from './rating.dto';

describe('CreateRatingDto', () => {
  it('should validate a correct DTO', async () => {
    const dto = plainToInstance(CreateRatingDto, {
      userId: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
      rating: 4.5,
      commuteId: 100,
    });
    const errors = await validate(dto);
    expect(errors.length).toBe(0);
  });

  it('should fail if userId is invalid', async () => {
    const dto = plainToInstance(CreateRatingDto, {
      userId: 'invalid-uuid',
      rating: 4.5,
      commuteId: 100,
    });
    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
  });

  it('should fail if rating is out of range', async () => {
    const dto = plainToInstance(CreateRatingDto, {
      userId: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
      rating: 6,
      commuteId: 100,
    });
    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
  });

  it('should fail if rating is missing', async () => {
    const dto = plainToInstance(CreateRatingDto, {
      userId: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
      commuteId: 100,
    });
    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
  });

  it('should fail if commuteId is missing', async () => {
    const dto = plainToInstance(CreateRatingDto, {
      userId: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
      rating: 4.5,
    });
    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
  });

  it('should fail if commuteId is not a number', async () => {
    const dto = plainToInstance(CreateRatingDto, {
      userId: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
      rating: 4.5,
      commuteId: 'not-a-number',
    });
    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
  });
});

describe('AverageRatingResponseDto', () => {
  it('should validate a correct DTO', async () => {
    const dto = plainToInstance(AverageRatingResponseDto, {
      averageRating: 4.2,
    });
    const errors = await validate(dto);
    expect(errors.length).toBe(0);
  });

  it('should fail if averageRating is missing', async () => {
    const dto = plainToInstance(AverageRatingResponseDto, {});
    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
  });
});

describe('RatingExistsResponseDto', () => {
  it('should validate a correct DTO', async () => {
    const dto = plainToInstance(RatingExistsResponseDto, {
      exists: true,
    });
    const errors = await validate(dto);
    expect(errors.length).toBe(0);
  });

  it('should fail if exists is missing', async () => {
    const dto = plainToInstance(RatingExistsResponseDto, {});
    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
  });
});
