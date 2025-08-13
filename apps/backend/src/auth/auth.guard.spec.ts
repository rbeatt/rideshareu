import { ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { AuthGuard } from './auth.guard';
import { AuthService } from './auth.service';

describe('AuthGuard', () => {
  let authGuard: AuthGuard;
  let authService: AuthService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthGuard,
        {
          provide: AuthService,
          useValue: {
            getAuthStatus: jest.fn(),
          },
        },
      ],
    }).compile();

    authGuard = module.get<AuthGuard>(AuthGuard);
    authService = module.get<AuthService>(AuthService);
  });

  it('should be defined', () => {
    expect(authGuard).toBeDefined();
  });

  it('should allow access if user is authenticated', async () => {
    const mockRequest = { headers: {} } as any;
    const mockContext = {
      switchToHttp: () => ({
        getRequest: () => mockRequest,
      }),
    } as ExecutionContext;

    jest.spyOn(authService, 'getAuthStatus').mockResolvedValue({
      isAuthenticated: true,
      user: { id: 1, username: 'test-user' },
    });

    const result = await authGuard.canActivate(mockContext);

    expect(result).toBe(true);
    expect(authService.getAuthStatus).toHaveBeenCalledWith(mockRequest);
  });

  it('should throw UnauthorizedException if user is not authenticated', async () => {
    const mockRequest = { headers: {} } as any;
    const mockContext = {
      switchToHttp: () => ({
        getRequest: () => mockRequest,
      }),
    } as ExecutionContext;

    jest.spyOn(authService, 'getAuthStatus').mockResolvedValue({
      isAuthenticated: false,
      user: null,
    });

    await expect(authGuard.canActivate(mockContext)).rejects.toThrow(
      UnauthorizedException,
    );
    expect(authService.getAuthStatus).toHaveBeenCalledWith(mockRequest);
  });

  it('should throw UnauthorizedException if user is null', async () => {
    const mockRequest = { headers: {} } as any;
    const mockContext = {
      switchToHttp: () => ({
        getRequest: () => mockRequest,
      }),
    } as ExecutionContext;

    jest.spyOn(authService, 'getAuthStatus').mockResolvedValue({
      isAuthenticated: true,
      user: null,
    });

    await expect(authGuard.canActivate(mockContext)).rejects.toThrow(
      UnauthorizedException,
    );
    expect(authService.getAuthStatus).toHaveBeenCalledWith(mockRequest);
  });
});
