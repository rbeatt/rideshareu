import {
  Body,
  Controller,
  Get,
  HttpException,
  HttpStatus,
  Post,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Request, Response } from 'express';
import {
  AuthConfirm,
  ChangeEmailBody,
  ChangePasswordBody,
  ResetPasswordBody,
  SetSessionBody,
  SignInBody,
  SignUpBody,
} from '../dto/auth.dto';
import { getAuthStatusResponse, userResponse } from '../utils/sampleResponses';
import { AuthGuard } from './auth.guard';
import { AuthService } from './auth.service';

@ApiTags('Authentication')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('reset-password')
  @ApiOperation({ summary: 'Reset user password' })
  @ApiResponse({
    status: 200,
    description: 'Password reset email sent successfully.',
    schema: {
      example: {
        status: 200,
        message: 'Password reset email sent successfully.',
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
        message: 'Failed to send password reset email. Please try again.',
      },
    },
  })
  async resetPassword(@Body() body: ResetPasswordBody) {
    try {
      const result = await this.authService.resetPassword(body.email);
      return { status: HttpStatus.OK, ...result };
    } catch (error) {
      throw new HttpException(
        error.message,
        error.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @UseGuards(AuthGuard)
  @Post('change-password')
  @ApiOperation({ summary: 'Change user password' })
  @ApiResponse({
    status: 200,
    description: 'Password updated successfully.',
    schema: {
      example: {
        status: 200,
        message: 'Password updated successfully.',
      },
    },
  })
  @ApiResponse({
    status: 500,
    description: 'Internal server error.',
    schema: {
      example: {
        status: 500,
        error: 'Error',
        message:
          'Password update failed. Please ensure your token is valid or try requesting a new reset link.',
      },
    },
  })
  async changePassword(@Body() body: ChangePasswordBody) {
    try {
      const result = await this.authService.changePassword(body.newPassword);
      return { status: HttpStatus.OK, ...result };
    } catch (error) {
      throw new HttpException(
        error.message,
        error.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @UseGuards(AuthGuard)
  @Post('change-email')
  @ApiOperation({ summary: 'Change user email' })
  @ApiResponse({
    status: 200,
    description: 'Email updated successfully.',
    schema: {
      example: {
        status: 200,
        message: 'Email updated successfully.',
      },
    },
  })
  @ApiResponse({
    status: 403,
    description: 'Email must be a valid UK university email address.',
    schema: {
      example: {
        status: 403,
        message: 'Email must be a valid UK university email address.',
      },
    },
  })
  @ApiResponse({
    status: 500,
    description: 'Internal server error.',
    schema: {
      example: {
        status: 500,
        error: 'Error',
        message:
          'Email update failed. Please ensure your token is valid and email is correct.',
      },
    },
  })
  async changeEmail(@Body() body: ChangeEmailBody) {
    try {
      const result = await this.authService.changeEmail(body.newEmail);
      return { status: HttpStatus.OK, ...result };
    } catch (error) {
      throw new HttpException(
        error.message,
        error.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Post('set-session')
  @ApiOperation({ summary: 'Set session tokens' })
  @ApiResponse({
    status: 200,
    description: 'Session set successfully.',
    schema: {
      example: {
        status: 200,
        message: 'Session set successfully',
      },
    },
  })
  @ApiResponse({
    status: 500,
    description: 'Internal server error.',
    schema: {
      example: {
        status: 500,
        error: 'Error',
        message:
          'Failed to set session. Please ensure your reset link is valid or request a new one.',
      },
    },
  })
  async setSession(@Body() body: SetSessionBody, @Res() response: Response) {
    try {
      const result = await this.authService.setSession(
        body.accessToken,
        body.refreshToken,
        response,
      );
      return { status: HttpStatus.OK, ...result };
    } catch (error) {
      throw new HttpException(
        error.message,
        error.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get('session')
  @ApiOperation({ summary: 'Get session tokens' })
  @ApiResponse({
    status: 200,
    description: 'Session set successfully.',
    schema: {
      example: {
        status: 200,
        accessToken: 'testToken',
        refreshToken: 'testToken',
      },
    },
  })
  @ApiResponse({
    status: 500,
    description: 'Internal server error.',
    schema: {
      example: {
        status: 500,
        error: 'Error',
        message:
          'Could not retrieve the current session: Please try again shortly.',
      },
    },
  })
  async getSession() {
    try {
      const result = await this.authService.getSession();
      return { status: HttpStatus.OK, ...result };
    } catch (error) {
      throw new HttpException(
        error.message,
        error.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get('status')
  @ApiOperation({ summary: 'Check authentication status' })
  @ApiResponse({
    status: 200,
    description: 'Authentication status retrieved successfully.',
    schema: {
      example: {
        status: 200,
        authStatus: getAuthStatusResponse,
      },
    },
  })
  @ApiResponse({
    status: 500,
    description: 'Internal server error.',
    schema: {
      example: {
        status: 500,
        error: 'Error',
        message:
          'Could not retrieve the current session: Please try again shortly.',
      },
    },
  })
  async checkAuthStatus(@Req() req: Request) {
    try {
      const authStatus = await this.authService.getAuthStatus(req);
      return { status: HttpStatus.OK, authStatus };
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.NOT_FOUND);
    }
  }

  @Post('sign-up')
  @ApiOperation({ summary: 'Register a new user' })
  @ApiResponse({
    status: 201,
    description: 'User registered successfully.',
    schema: {
      example: {
        message: 'User registered successfully',
        user: userResponse,
      },
    },
  })
  @ApiResponse({
    status: 409,
    description: 'Email already in use.',
    schema: {
      example: {
        statusCode: 409,
        error: 'Error',
        message: 'Email already in use.',
      },
    },
  })
  @ApiResponse({
    status: 403,
    description:
      'Registration is only allowed with a valid UK university email address.',
    schema: {
      example: {
        statusCode: 403,
        message:
          'Registration is only allowed with a valid UK university email address.',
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
        message:
          'Sign-up could not be completed: Please verify your details and try again.',
      },
    },
  })
  async signUp(@Body() body: SignUpBody) {
    const { email, password } = body;

    try {
      const emailExists = await this.authService.emailExists(email);
      if (emailExists) {
        throw new HttpException('Email already in use.', HttpStatus.CONFLICT);
      }

      const user = await this.authService.signUp(email, password);
      return { message: 'User registered successfully', user };
    } catch (error) {
      throw new HttpException(
        error.message,
        error.status || HttpStatus.BAD_REQUEST,
      );
    }
  }

  @Post('sign-in')
  @ApiOperation({ summary: 'Sign in an existing user' })
  @ApiResponse({
    status: 201,
    description: 'User signed in successfully.',
    schema: {
      example: {
        message: 'User signed in successfully',
        user: userResponse,
      },
    },
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized or Error',
    schema: {
      example: {
        statusCode: 401,
        error: 'Error',
        message:
          'Login failed: Please check your email and password and try again.',
      },
    },
  })
  async signIn(@Body() body: SignInBody, @Res() res: Response) {
    const { email, password } = body;

    try {
      const { user, session } = await this.authService.signIn(
        email,
        password,
        res,
      );
      return { message: 'User signed in successfully', user, session };
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.UNAUTHORIZED);
    }
  }

  @ApiOperation({ summary: 'Confirm authentication via OTP or magic link' })
  @ApiResponse({
    status: 201,
    description: 'User confirmed successfully.',
    schema: {
      example: {
        message: 'User confirmed successfully',
        user: userResponse,
      },
    },
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized',
    schema: {
      example: {
        statusCode: 401,
        error: 'Unauthorised',
        message: "user sign in couldn't be completed",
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
        message:
          'Login failed: Please check your email and password and try again.',
      },
    },
  })
  @Post('confirm')
  async confirm(@Body() body: AuthConfirm, @Res() res: Response) {
    const { token, type } = body;

    try {
      const { user, session } = await this.authService.authConfirm(
        token,
        type,
        res,
      );
      return { message: 'User signed in successfully', user, session };
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.UNAUTHORIZED);
    }
  }

  @Post('sign-out')
  @ApiOperation({ summary: 'Sign out the user' })
  @ApiResponse({
    status: 200,
    description: 'User signed out successfully.',
    schema: {
      example: {
        message: 'Signed out successfully',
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
        message:
          'Sign-out was unsuccessful: Please try again or contact support if this issue continues.',
      },
    },
  })
  async signOut(@Res() res: Response) {
    try {
      await this.authService.signOut(res);
      return { message: 'Signed out successfully' };
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Get('user')
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: 'Get user details' })
  @ApiResponse({
    status: 200,
    description: 'User details retrieved successfully.',
    schema: {
      example: {
        status: 200,
        user: {
          email: 'jross19@qub.ac.uk',
          userId: 'd24db25a-ba53-441e-b1fc-0149251b70e5',
        },
      },
    },
  })
  @ApiResponse({
    status: 404,
    description: 'User not found.',
    schema: {
      example: {
        statusCode: 404,
        message: 'Retrieval of user unsuccessful.',
      },
    },
  })
  async getUser(@Req() req: Request) {
    try {
      const user = await this.authService.getUser(req);
      return { status: HttpStatus.OK, user };
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.NOT_FOUND);
    }
  }

  @Post('refresh')
  @ApiOperation({ summary: 'Refresh user session tokens' })
  @ApiResponse({
    status: 200,
    description: 'Session refreshed successfully.',
    schema: {
      example: {
        status: 200,
        message: 'Session refreshed successfully.',
      },
    },
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized',
    schema: {
      example: {
        statusCode: 401,
        message: 'Failed to refresh session.',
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
        message: 'Failed to refresh session.',
      },
    },
  })
  async refresh(@Req() req: Request, @Res() res: Response) {
    try {
      const result = await this.authService.refreshToken(res, req);
      return res.status(HttpStatus.OK).json(result);
    } catch (error) {
      if (error.status === HttpStatus.UNAUTHORIZED) {
        throw new HttpException(
          'Refresh token not found or invalid. Please log in again.',
          HttpStatus.UNAUTHORIZED,
        );
      }

      throw new HttpException(
        error.message || 'Failed to refresh session.',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
