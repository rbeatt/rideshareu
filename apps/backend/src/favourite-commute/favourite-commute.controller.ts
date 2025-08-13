import {
  Body,
  Controller,
  Delete,
  Get,
  HttpException,
  HttpStatus,
  Param,
  Post,
  Res,
  UseGuards,
} from '@nestjs/common';
import { ApiBody, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Response } from 'express';
import { AuthGuard } from '../auth/auth.guard';
import {
  CreateFavouriteCommuteDto,
  DeleteFavouriteCommuteDto,
} from '../dto/favourite-commute.dto';
import { FavouriteCommuteService } from './favourite-commute.service';

@ApiTags('Favourite Commutes')
@Controller('favourite-commutes')
export class FavouriteCommuteController {
  constructor(
    private readonly favouriteCommuteService: FavouriteCommuteService,
  ) {}

  @Post()
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: 'Add a commute to the user’s favourites' })
  @ApiBody({ type: CreateFavouriteCommuteDto })
  @ApiResponse({
    status: 201,
    description: 'Commute added to favourites successfully',
    schema: {
      example: { success: true, message: 'Commute added to favourites' },
    },
  })
  @ApiResponse({
    status: 409,
    description: 'Commute already exists in user favourites',
  })
  @ApiResponse({
    status: 500,
    description: 'Internal server error',
  })
  async addFavouriteCommute(
    @Body() createFavouriteCommuteDto: CreateFavouriteCommuteDto,
    @Res() res: Response,
  ) {
    try {
      const data = await this.favouriteCommuteService.addCommuteToFavourites(
        createFavouriteCommuteDto.userId,
        createFavouriteCommuteDto.commuteId,
      );
      return res.status(HttpStatus.CREATED).json({});
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }

  @Get('user/:userId')
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: 'Get all favourite commute IDs for a user' })
  @ApiResponse({
    status: 200,
    description: 'Favourite commute IDs retrieved successfully',
    schema: {
      example: [123, 456, 789],
    },
  })
  @ApiResponse({
    status: 404,
    description: 'No favourite commutes found for user',
  })
  @ApiResponse({
    status: 500,
    description: 'Internal server error',
  })
  async getUserFavouriteCommutes(
    @Param('userId') userId: string,
    @Res() res: Response,
  ) {
    try {
      const favouriteCommuteIds =
        await this.favouriteCommuteService.getUserFavouriteCommutes(userId);
      return res.status(HttpStatus.OK).json(favouriteCommuteIds);
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }

  @Delete()
  @ApiOperation({ summary: 'Delete a favourite commute' })
  @ApiBody({ type: DeleteFavouriteCommuteDto })
  @ApiResponse({
    status: 200,
    description: 'Favourite commute deleted successfully',
    schema: {
      example: { success: true, message: 'Favourite commute deleted' },
    },
  })
  @ApiResponse({
    status: 404,
    description: 'Favourite commute not found',
  })
  @ApiResponse({
    status: 500,
    description: 'Internal server error',
  })
  async deleteFavouriteCommute(
    @Body() deleteFavouriteCommuteDto: DeleteFavouriteCommuteDto,
    @Res() res: Response,
  ) {
    try {
      const data = await this.favouriteCommuteService.deleteFavouriteCommute(
        deleteFavouriteCommuteDto.userId,
        deleteFavouriteCommuteDto.commuteId,
      );
      return res.status(HttpStatus.OK).json({});
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }
}
