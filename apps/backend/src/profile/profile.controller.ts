import {
  Body,
  Controller,
  Get,
  HttpException,
  Param,
  Post,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Express } from 'express';
import { AuthGuard } from '../auth/auth.guard';
import { UserIdParam } from '../dto/common.dto';
import { UpdateProfileBody, UserProfileData } from '../dto/profile.dto';
import { ProfileService } from './profile.service';

@ApiTags('Profile')
@Controller('profile')
export class ProfileController {
  constructor(private readonly profileService: ProfileService) {}

  @Post('update')
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: 'Update a user profile' })
  @ApiResponse({
    status: 200,
    description: 'Profile updated successfully.',
    schema: {
      example: {
        message: 'Profile updated successfully',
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
        message: 'Profile update failed',
      },
    },
  })
  async updateProfile(@Body() body: UpdateProfileBody) {
    const { userId, ...profileData } = body;

    try {
      await this.profileService.updateUserProfile(userId, profileData);
      return { message: 'Profile updated successfully' };
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }

  @Post('create')
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: 'Create a new user profile' })
  @ApiResponse({
    status: 201,
    description: 'Profile created successfully.',
    schema: {
      example: {
        message: 'Profile created successfully',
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
        message: 'Profile creation failed',
      },
    },
  })
  async createProfile(@Body() body: UpdateProfileBody) {
    const { userId, ...profileData } = body;
    try {
      await this.profileService.createUserProfile(userId, profileData);
      return { message: 'Profile created successfully' };
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }

  @Get('view/:userId')
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: 'View a user profile' })
  @ApiResponse({
    status: 200,
    description: 'Profile retrieved successfully.',
    type: UserProfileData,
  })
  @ApiResponse({
    status: 404,
    description: 'Profile not found.',
    schema: {
      example: {
        statusCode: 404,
        error: 'Not Found',
        message: 'user profile not found',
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
        message: 'Failed to retrieve user profile',
      },
    },
  })
  async viewProfile(@Param() param: UserIdParam) {
    try {
      return await this.profileService.viewUserProfile(param.userId);
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }

  @Get('has-profile/:userId')
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: 'Check if a user has a profile' })
  @ApiResponse({
    status: 200,
    description: 'User Profile Present',
    schema: {
      example: true,
    },
  })
  @ApiResponse({
    status: 200,
    description: 'User Profile Not Present',
    schema: {
      example: false,
    },
  })
  @ApiResponse({
    status: 500,
    description: 'Internal Server Error',
    schema: {
      example: {
        statusCode: 500,
        error: 'Error',
        message: 'Failed to retrieve user profile',
      },
    },
  })
  async hasProfile(@Param() param: UserIdParam) {
    try {
      return await this.profileService.hasUserProfile(param.userId);
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }

  @Post('upload-avatar/:userId')
  @UseGuards(AuthGuard)
  @UseInterceptors(FileInterceptor('avatar'))
  @ApiOperation({ summary: 'Upload user avatar' })
  @ApiResponse({
    status: 200,
    description: 'Avatar uploaded successfully.',
    schema: {
      example: {
        message: 'Avatar uploaded successfully',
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
        message: 'Avatar upload failed',
      },
    },
  })
  async uploadAvatar(
    @Param() param: UserIdParam,
    @UploadedFile() file: Express.Multer.File,
  ) {
    try {
      await this.profileService.uploadAvatar(param.userId, file);
      return { message: 'Avatar uploaded successfully' };
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }

  @Get('all-users/:userId')
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: 'View all user profiles apart from self' })
  @ApiResponse({
    status: 200,
    description: 'Profile retrieved successfully.',
    type: [UserProfileData],
  })
  @ApiResponse({
    status: 500,
    description: 'Internal Server Error',
    schema: {
      example: {
        statusCode: 500,
        error: 'Error',
        message: 'Failed to retrieve following list',
      },
    },
  })
  async getAllUsers(@Param() param: UserIdParam) {
    try {
      return await this.profileService.getAllUsers(param.userId);
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }
}
