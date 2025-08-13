import { Body, Controller, Get, Param, Post, Put, Query } from '@nestjs/common';
import { ApiOperation, ApiResponse } from '@nestjs/swagger';
import { IdParam } from '../dto/common.dto';
import {
  ChangeJoinRequestStatusBody,
  CreateJoinRequestBody,
  GetJoinRequestsQuery,
} from '../dto/join-request.dto';
import {
  createJoinRequestResponse,
  getJoinRequestsResponse,
} from '../utils/sampleResponses';
import { JoinRequestService } from './join-request.service';

@Controller('join-requests')
export class JoinRequestController {
  constructor(private readonly joinRequestService: JoinRequestService) {}

  @Post()
  @ApiOperation({ summary: 'Create a join request' })
  @ApiResponse({
    status: 201,
    description: 'Successfully created a join request.',
    schema: {
      example: createJoinRequestResponse,
    },
  })
  @ApiResponse({
    status: 409,
    description: 'Join request already exists',
    schema: {
      example: {
        statusCode: 409,
        error: 'Conflict',
        message: 'Join request already exists',
      },
    },
  })
  @ApiResponse({
    status: 500,
    description: 'Failed to create a join request.',
    schema: {
      example: {
        statusCode: 500,
        error: 'Error',
        message: 'Failed to create a join request.',
      },
    },
  })
  async createJoinRequest(
    @Body() createJoinRequestBody: CreateJoinRequestBody,
  ) {
    const { userId, commuteId } = createJoinRequestBody;
    return this.joinRequestService.createJoinRequest(userId, commuteId);
  }

  @Get()
  @ApiOperation({ summary: 'Get join requests' })
  @ApiResponse({
    status: 200,
    description: 'Successfully retrieved join requests.',
    schema: {
      example: getJoinRequestsResponse,
    },
  })
  @ApiResponse({
    status: 500,
    description: 'Failed to get join requests.',
    schema: {
      example: {
        statusCode: 500,
        error: 'Error',
        message: 'Failed to retrieve participant join requests',
      },
    },
  })
  async getJoinRequests(@Query() query: GetJoinRequestsQuery) {
    const { role, userId } = query;
    return this.joinRequestService.getJoinRequests(userId, role);
  }

  @Put(':id/status')
  @ApiOperation({ summary: 'Update join request status' })
  @ApiResponse({
    status: 200,
    description: 'Successfully updated join request status.',
    schema: {
      example: {},
    },
  })
  @ApiResponse({
    status: 500,
    description: 'Failed to update a join request.',
    schema: {
      example: {
        statusCode: 500,
        error: 'Error',
        message: 'Failed to change request status to Approved',
      },
    },
  })
  async changeRequestStatus(
    @Param() param: IdParam,
    @Body() changeJoinRequestStatusBody: ChangeJoinRequestStatusBody,
  ) {
    const { status } = changeJoinRequestStatusBody;
    return this.joinRequestService.changeRequestStatus(param.id, status);
  }
}
