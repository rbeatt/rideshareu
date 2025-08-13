import {
  Body,
  Controller,
  Get,
  HttpStatus,
  Post,
  Query,
  Res,
} from '@nestjs/common';
import {
  ApiBody,
  ApiOperation,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { Response } from 'express';
import {
  AverageRatingResponseDto,
  CreateRatingDto,
  RatingExistsResponseDto,
} from '../dto/rating.dto';
import { RatingService } from './rating.service';

@ApiTags('Ratings')
@Controller('ratings')
export class RatingController {
  constructor(private readonly ratingService: RatingService) {}

  @Post()
  @ApiOperation({ summary: 'Create a rating for a user' })
  @ApiBody({ type: CreateRatingDto })
  @ApiResponse({
    status: 201,
    description: 'Rating created successfully',
    schema: {
      example: [
        {
          rating_id: 1,
          user_id: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
          commute_id: 100,
          rating: 4.5,
        },
      ],
    },
  })
  @ApiResponse({
    status: 500,
    description: 'Error saving rating',
  })
  async createRating(
    @Body() createRatingDto: CreateRatingDto,
    @Res() res: Response,
  ) {
    try {
      const data = await this.ratingService.createRating(
        createRatingDto.userId,
        createRatingDto.commuteId,
        createRatingDto.rating,
      );
      return res.status(HttpStatus.CREATED).json(data);
    } catch (error) {
      if (error.message === 'Rating already exists') {
        return res.status(HttpStatus.CONFLICT).json({ message: error.message });
      }
      return res
        .status(HttpStatus.INTERNAL_SERVER_ERROR)
        .json({ message: 'Error creating rating' });
    }
  }

  @Get('average')
  @ApiOperation({ summary: 'Get the average rating for a user' })
  @ApiQuery({
    name: 'userId',
    type: String,
    description: 'UUID of the user',
  })
  @ApiResponse({
    status: 200,
    description: 'Average rating retrieved successfully',
    type: AverageRatingResponseDto,
    schema: { example: { averageRating: 4.2 } },
  })
  @ApiResponse({
    status: 500,
    description: 'Error retrieving average rating',
  })
  async getAverageRating(
    @Query('userId') userId: string,
    @Res() res: Response,
  ) {
    const averageRating = await this.ratingService.getAverageRating(userId);
    return res.status(HttpStatus.OK).json({ averageRating });
  }

  @Get('rating-exists')
  @ApiOperation({
    summary:
      'Check if a rating has been given for a specific commute by a user',
  })
  @ApiQuery({
    name: 'userId',
    type: String,
    description: 'UUID of the user leaving the rating',
  })
  @ApiQuery({
    name: 'commuteId',
    type: Number,
    description: 'ID of the commute being rated',
  })
  @ApiResponse({
    status: 200,
    description: 'Rating existence status',
    type: RatingExistsResponseDto,
    schema: { example: { exists: true } },
  })
  @ApiResponse({
    status: 500,
    description: 'Error checking rating existence',
  })
  async ratingExists(
    @Query('userId') userId: string,
    @Query('commuteId') commuteId: number,
    @Res() res: Response,
  ) {
    const exists = await this.ratingService.ratingExists(userId, commuteId);
    return res.status(HttpStatus.OK).json({ exists });
  }
}
