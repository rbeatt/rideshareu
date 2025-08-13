import {
  Controller,
  Get,
  HttpException,
  HttpStatus,
  Param,
  UseGuards,
} from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { AuthGuard } from '../auth/auth.guard';
import { IdParam } from '../dto/common.dto';
import { universityListResponse } from '../utils/sampleResponses';
import { UniversityService } from './university.service';

@ApiTags('University')
@Controller('university')
export class UniversityController {
  constructor(private readonly universityService: UniversityService) {}

  @Get('list-all')
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: 'List all universities' })
  @ApiResponse({
    status: 200,
    description: 'Universities retrieved successfully.',
    schema: {
      example: universityListResponse,
    },
  })
  @ApiResponse({
    status: 500,
    description: 'Internal server error.',
    schema: {
      example: {
        statusCode: 500,
        error: 'Error',
        message: 'Failed to fetch universities',
      },
    },
  })
  async listAll() {
    try {
      return await this.universityService.listAllUnis();
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }

  @Get(':id')
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: 'Get details of a specific university by ID' })
  @ApiResponse({
    status: 200,
    description: 'University retrieved successfully.',
    schema: {
      example: {
        universityId: 1,
        universityName: "Queen's University Belfast",
        coordinates: '-5.9351277351379395,54.58442306518555',
      },
    },
  })
  @ApiResponse({
    status: 404,
    description: 'University not found.',
    schema: {
      example: {
        statusCode: 404,
        error: 'Error',
        message: 'University not found',
      },
    },
  })
  @ApiResponse({
    status: 500,
    description: 'Failed to fetch University.',
    schema: {
      example: {
        statusCode: 500,
        error: 'Error',
        message: 'Failed to fetch University',
      },
    },
  })
  async getUniversity(@Param() param: IdParam) {
    try {
      const university = await this.universityService.getUniversityById(
        param.id,
      );
      if (!university) {
        throw new HttpException('University not found', HttpStatus.NOT_FOUND);
      }
      return university;
    } catch (error) {
      throw new HttpException('Failed to fetch University', error.status);
    }
  }
}
