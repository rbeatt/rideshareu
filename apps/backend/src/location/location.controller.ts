import { Controller, Get, HttpException } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { locationsResponse } from '../utils/sampleResponses';
import { LocationService } from './location.service';

@ApiTags('Location')
@Controller('location')
export class LocationController {
  constructor(private readonly locationService: LocationService) {}

  @Get()
  @ApiOperation({ summary: 'Get a list of start locations' })
  @ApiResponse({
    status: 200,
    description: 'Successfully retrieved the list of start locations.',
    schema: {
      example: locationsResponse,
    },
  })
  @ApiResponse({
    status: 404,
    description: 'Start location not found',
    schema: {
      example: {
        statusCode: 404,
        error: 'Not Found',
        message: 'Start location not found',
      },
    },
  })
  @ApiResponse({
    status: 500,
    description: 'Failed to retrieve start locations.',
    schema: {
      example: {
        statusCode: 500,
        error: 'Error',
        message: 'Failed to retrieve start locations',
      },
    },
  })
  async getStartLocations() {
    try {
      return await this.locationService.getStartLocations();
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }
}
