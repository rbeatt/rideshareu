import {
  Body,
  Controller,
  Get,
  HttpException,
  HttpStatus,
  Param,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { AuthGuard } from '../auth/auth.guard';
import { IdParam, UserIdParam } from '../dto/common.dto';
import { CommuteCreate, CommuteData, CommuteUpdate } from '../dto/commute.dto';
import { CommuteDetails } from '../dto/commutecombined.dto';
import { CommuteService } from './commute.service';

@ApiTags('Commutes')
@Controller('commutes')
export class CommuteController {
  constructor(private readonly commuteService: CommuteService) {}

  @Post()
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: 'Create a new commute' })
  @ApiResponse({
    status: 201,
    description: 'Commute created successfully',
    schema: {
      example: {
        success: true,
        commuteId: 123,
      },
    },
  })
  @ApiResponse({
    status: 404,
    description: 'No commutes found',
    schema: {
      example: {
        statusCode: 404,
        message: 'No commutes found',
      },
    },
  })
  @ApiResponse({
    status: 500,
    description: 'Internal server error.',
    schema: {
      example: {
        statusCode: 500,
        error: 'Error',
        message: 'Error creating commute',
      },
    },
  })
  async createCommute(@Body() commuteData: CommuteCreate) {
    try {
      const result = await this.commuteService.createCommute(commuteData);
      return {
        success: true,
        commuteId: result.commuteId,
      };
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }

  @Post('complete')
  @UseGuards(AuthGuard)
  @ApiResponse({
    status: 200,
    description: 'Update Complete commutes successful',
    schema: {
      example: { status: 200 },
    },
  })
  @ApiResponse({
    status: 500,
    description: 'Internal server error.',
    schema: {
      example: {
        statusCode: 500,
        error: 'Error',
        message: '`Error fetching user commutes',
      },
    },
  })
  async completeCommutes(): Promise<{ status: HttpStatus }> {
    await this.commuteService.completeCommutes();
    return { status: HttpStatus.OK };
  }

  @Get('combined')
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: 'Get all combined commute data' })
  @ApiResponse({
    status: 200,
    description: 'List of all combined commute data.',
    type: [CommuteDetails],
  })
  @ApiResponse({
    status: 500,
    description: 'Internal server error.',
    schema: {
      example: {
        statusCode: 500,
        error: 'Error',
        message: 'Error fetching commutes',
      },
    },
  })
  async getCommutesCombined(): Promise<CommuteDetails[]> {
    try {
      return this.commuteService.getCommutesCombined();
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }

  @Get(':id')
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: 'Get a specific commute by ID' })
  @ApiResponse({
    status: 200,
    description: 'Commute details retrieved successfully.',
    type: CommuteData,
  })
  @ApiResponse({
    status: 404,
    description: 'Commute not found.',
    schema: {
      example: {
        statusCode: 404,
        error: 'Error',
        message: 'Commute not found',
      },
    },
  })
  @ApiResponse({
    status: 500,
    description: 'Internal server error.',
    schema: {
      example: {
        statusCode: 500,
        error: 'Error',
        message: 'Failed to retrieve commute',
      },
    },
  })
  async getCommute(@Param() param: IdParam) {
    try {
      const commute = await this.commuteService.getCommuteById(param.id);
      if (!commute) {
        throw new HttpException('Commute not found', HttpStatus.NOT_FOUND);
      }
      return commute;
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }

  @Post(':id')
  @ApiOperation({ summary: 'Update commute details by ID' })
  @ApiResponse({
    status: 200,
    description: 'Commute updated successfully.',
    schema: {
      example: {
        message: 'Commute updated successfully',
      },
    },
  })
  @ApiResponse({
    status: 500,
    description: 'Internal server error.',
    schema: {
      example: {
        statusCode: 500,
        error: 'Error',
        message: 'Commute update failed',
      },
    },
  })
  async updateCommute(
    @Param() param: IdParam,
    @Body() updateData: CommuteUpdate,
  ) {
    try {
      await this.commuteService.updateCommute(param.id, updateData);
      return { message: 'Commute updated successfully' };
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }

  @Post('cancel/:id')
  @ApiOperation({ summary: 'Cancel a specific commute by ID' })
  @ApiResponse({
    status: 200,
    description: 'Commute cancelled successfully.',
    schema: {
      example: {
        message: 'Cancel commute successful',
      },
    },
  })
  @ApiResponse({
    status: 500,
    description: 'Internal server error.',
    schema: {
      example: {
        statusCode: 500,
        error: 'Error',
        message: 'Commute deletion failed',
      },
    },
  })
  async cancelCommute(@Param() param: IdParam) {
    try {
      await this.commuteService.cancelCommute(param.id);
      return { message: 'Cancel commute successful' };
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }

  @Get('user/:userId')
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: 'Get all commutes for a specific user by ID' })
  @ApiResponse({
    status: 200,
    description: 'List of user-specific commutes.',
    type: [CommuteData],
  })
  @ApiResponse({
    status: 500,
    description: 'Internal server error.',
    schema: {
      example: {
        statusCode: 500,
        error: 'Error',
        message: 'Failed to retrieve user commutes',
      },
    },
  })
  async getUserCommutes(
    @Param() param: UserIdParam,
  ): Promise<CommuteDetails[]> {
    try {
      return await this.commuteService.getUserCommutes(param.userId);
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }

  @Get('user/:userId/combined')
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: 'Get combined commute data for a user by ID' })
  @ApiResponse({
    status: 200,
    description: 'List of user-specific combined commute data.',
    type: [CommuteDetails],
  })
  @ApiResponse({
    status: 404,
    description: 'No commutes found for user',
    schema: {
      example: {
        statusCode: 404,
        error: 'Not Found',
        message: 'No commutes found for user',
      },
    },
  })
  @ApiResponse({
    status: 500,
    description: 'Internal server error.',
    schema: {
      example: {
        statusCode: 500,
        error: 'Error',
        message: 'Error fetching user commutes',
      },
    },
  })
  async getUserCommutesCombinedById(
    @Param() param: UserIdParam,
  ): Promise<CommuteDetails[]> {
    try {
      return await this.commuteService.getUserCommutesCombinedById(
        param.userId,
      );
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }

  @Get('user/:userId/history')
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: 'Get commute history for a specific user by ID' })
  @ApiResponse({
    status: 200,
    description: 'List of user-specific commute history.',
    type: [CommuteDetails],
  })
  @ApiResponse({
    status: 404,
    description: 'Internal server error.',
    schema: {
      example: {
        statusCode: 404,
        error: 'Not Found',
        message: 'No commutes found for user',
      },
    },
  })
  @ApiResponse({
    status: 500,
    description: 'Internal server error.',
    schema: {
      example: {
        statusCode: 500,
        error: 'Error',
        message: 'Error fetching commute history',
      },
    },
  })
  async getCommuteHistory(
    @Param() param: UserIdParam,
  ): Promise<CommuteDetails[]> {
    try {
      return await this.commuteService.getCommuteHistory(param.userId);
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }

  @Get('user/:userId/joined')
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: 'Get joined commutes for a specific user by ID' })
  @ApiResponse({
    status: 200,
    description: 'List of user-specific joined commutes.',
    type: [CommuteDetails],
  })
  @ApiResponse({
    status: 404,
    description: 'Internal server error.',
    schema: {
      example: {
        statusCode: 404,
        error: 'Not Found',
        message: 'No commutes found for user',
      },
    },
  })
  @ApiResponse({
    status: 500,
    description: 'Internal server error.',
    schema: {
      example: {
        statusCode: 500,
        error: 'Error',
        message: 'Error fetching joined commutes',
      },
    },
  })
  async getJoinedCommutes(
    @Param() param: UserIdParam,
  ): Promise<CommuteDetails[]> {
    try {
      return await this.commuteService.getJoinedCommutes(param.userId);
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }
}
