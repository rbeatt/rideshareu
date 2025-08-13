import {
  Controller,
  Get,
  HttpException,
  Param,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiOperation, ApiResponse } from '@nestjs/swagger';
import { AuthGuard } from '../auth/auth.guard';
import { UserIdParam } from '../dto/common.dto';
import { FollowIdParam } from '../dto/profile.following.dto';
import { ProfileService } from './profile.service';

@Controller('profile/following')
export class ProfileFollowingController {
  constructor(private readonly profileService: ProfileService) {}

  @Get(':userId')
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: 'View all user ids followed' })
  @ApiResponse({
    status: 200,
    description: 'Profile ids successfully.',
    type: [String],
  })
  @ApiResponse({
    status: 500,
    description: 'Internal Server Error',
    schema: {
      example: {
        statusCode: 500,
        error: 'Error',
        message: 'Failed to retrieve users',
      },
    },
  })
  async getFollowing(@Param() param: UserIdParam) {
    try {
      return await this.profileService.getFollowing(param.userId);
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }

  @Post(':userId/add/:followId')
  @ApiOperation({ summary: 'Add user to following' })
  @ApiResponse({
    status: 200,
    description: 'follow successfully.',
    schema: {
      example: {
        message: 'User added to following list',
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
        message: 'Failed to add user to following list',
      },
    },
  })
  @UseGuards(AuthGuard)
  async addFollowing(@Param() param: FollowIdParam) {
    try {
      await this.profileService.addFollowing(param.userId, param.followId);
      return { message: 'User added to following list' };
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }

  @Post(':userId/delete/:followId')
  @ApiOperation({ summary: 'remove user from following' })
  @ApiResponse({
    status: 200,
    description: 'unfollow successfully.',
    schema: {
      example: {
        message: 'User removed from following list',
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
        message: 'Failed to remove user from following list',
      },
    },
  })
  @UseGuards(AuthGuard)
  async removeFollowing(@Param() param: FollowIdParam) {
    try {
      await this.profileService.removeFollowing(param.userId, param.followId);
      return { message: 'User removed from following list' };
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }

  @Post(':userId/delete-all')
  @ApiOperation({ summary: 'Remove all users from following' })
  @ApiResponse({
    status: 200,
    description: 'remove successfully.',
    schema: {
      example: {
        message: 'Following list cleared',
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
        message: 'Failed to clear following list',
      },
    },
  })
  @UseGuards(AuthGuard)
  async clearFollowing(@Param() param: UserIdParam) {
    try {
      await this.profileService.clearFollowing(param.userId);
      return { message: 'Following list cleared' };
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }
}
