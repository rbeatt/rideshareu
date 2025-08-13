import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Request } from 'express';
import { AuthService } from './auth.service';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private readonly authService: AuthService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest<Request>();

    const { isAuthenticated, user } = await this.authService.getAuthStatus(req);

    if (!isAuthenticated || !user) {
      throw new UnauthorizedException('User is not authenticated');
    }

    return true;
  }
}
