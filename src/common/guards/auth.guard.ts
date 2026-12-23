import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Request } from 'express';

export interface AuthenticatedRequest extends Request {
  user?: { role: string };
}

@Injectable()
export class AuthGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const authorization = request.headers.authorization;

    if (
      typeof authorization !== 'string' ||
      !authorization.startsWith('Bearer ') ||
      authorization.slice(7).trim().length === 0
    ) {
      throw new UnauthorizedException('Bearer token is required');
    }

    const roleHeader = request.headers['x-user-role'];
    request.user = {
      role: Array.isArray(roleHeader) ? roleHeader[0] : roleHeader ?? '',
    };

    return true;
  }
}
