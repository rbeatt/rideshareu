import {
  Controller,
  Get,
  HttpException,
  Param,
  UseGuards,
} from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { AuthGuard } from '../auth/auth.guard';
import { IdParam } from '../dto/common.dto';
import { InfoFromMakeParam } from '../dto/vehicle.dto';
import { VehicleService } from './vehicle.service';

@ApiTags('Vehicle')
@Controller('vehicle')
export class VehicleController {
  constructor(private readonly vehicleService: VehicleService) {}

  @Get('make/:id')
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: 'Get the make of a specific vehicle by ID' })
  @ApiResponse({
    status: 200,
    description: 'Vehicle makes retrieved successfully.',
    schema: {
      example: {
        make: 'Toyota',
      },
    },
  })
  @ApiResponse({
    status: 404,
    description: 'Vehicle makes not found',
    schema: {
      example: {
        statusCode: 404,
        error: 'Not Found',
        message: 'vehicle makes not found',
      },
    },
  })
  @ApiResponse({
    status: 500,
    description: 'Internal server error',
    schema: {
      example: {
        statusCode: 500,
        error: 'Error',
        message: 'Failed to retrieve vehicle make',
      },
    },
  })
  async vehicleMake(@Param() param: IdParam) {
    try {
      return await this.vehicleService.viewVehicleMake(param.id);
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }

  @Get('all-makes')
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: 'Retrieve all vehicle makes' })
  @ApiResponse({
    status: 200,
    description: 'Vehicle makes retrieved successfully.',
    schema: {
      example: [{ make: 'Toyota' }, { make: 'Mazda' }],
    },
  })
  @ApiResponse({
    status: 404,
    description: 'Vehicle makes not found',
    schema: {
      example: {
        statusCode: 404,
        error: 'Not Found',
        message: 'vehicle makes not found',
      },
    },
  })
  @ApiResponse({
    status: 500,
    description: 'Internal Server Error',
    schema: {
      example: {
        statusCode: 500,
        error: 'Error',
        message: 'Failed to retrieve vehicle makes',
      },
    },
  })
  async allMakes() {
    try {
      return await this.vehicleService.viewAllMakes();
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }

  @Get('info/:vehicleMake')
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: 'Get details of a specific vehicle make' })
  @ApiResponse({
    status: 200,
    description: 'Details of the vehicle make retrieved successfully.',
    schema: {
      example: {
        make: 'Toyota',
        model: 'Corolla',
        description: '1.8 HYB GR Sport',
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
        message: 'Failed to retrieve vehicle info',
      },
    },
  })
  @ApiResponse({
    status: 404,
    description: 'Not Found',
    schema: {
      example: {
        statusCode: 404,
        error: 'Error',
        message: 'vehicle info not found',
      },
    },
  })
  async infoFromMake(@Param() param: InfoFromMakeParam) {
    try {
      return await this.vehicleService.viewInfoOfMake(param.vehicleMake);
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }
}
