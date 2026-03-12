import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Request } from 'express';
import { AuthService } from './auth.service';

export type AuthedRequest = Request & {
  user?: { id: string; role: string; companyId: string; email: string };
};

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(private readonly auth: AuthService) {}

  canActivate(context: ExecutionContext) {
    const req = context.switchToHttp().getRequest<AuthedRequest>();
    const header = req.headers.authorization;
    if (!header)
      throw new UnauthorizedException('Missing Authorization header');
    const [type, token] = header.split(' ');
    if (type !== 'Bearer' || !token)
      throw new UnauthorizedException('Invalid Authorization header');
    const payload = this.auth.verify(token);
    req.user = {
      id: payload.sub,
      role: payload.role,
      companyId: payload.companyId,
      email: payload.email,
    };
    return true;
  }
}
