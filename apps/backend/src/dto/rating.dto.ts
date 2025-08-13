import { ApiProperty } from '@nestjs/swagger';
import {
  IsBoolean,
  IsNotEmpty,
  IsNumber,
  IsUUID,
  Max,
  Min,
} from 'class-validator';

export class CreateRatingDto {
  @ApiProperty({
    description: 'The UUID of the user leaving the rating',
    example: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
  })
  @IsUUID()
  @IsNotEmpty()
  userId: string;

  @ApiProperty({
    description: 'The rating value',
    example: 4.5,
  })
  @IsNumber()
  @Min(0)
  @Max(5)
  rating: number;

  @ApiProperty({
    description: 'The ID of the commute being rated',
    example: 100,
  })
  @IsNumber()
  @IsNotEmpty()
  commuteId: number;
}

export class AverageRatingResponseDto {
  @ApiProperty({
    description: 'The average rating for the user',
    example: 4.2,
  })
  @IsNotEmpty()
  @IsNumber()
  averageRating: number;
}

export class RatingExistsResponseDto {
  @ApiProperty({
    description:
      'Indicates whether a rating exists for the given commute by the user',
    example: true,
  })
  @IsNotEmpty()
  @IsBoolean()
  exists: boolean;
}
