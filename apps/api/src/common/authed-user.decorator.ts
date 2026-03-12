import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { AuthedRequest } from '../auth/auth.guard';

export type RequestUser = {
  id: string;
  role: string;
  companyId: string;
  email: string;
};

export const AuthedUser = createParamDecorator(
  (_: unknown, ctx: ExecutionContext): RequestUser => {
    const req = ctx.switchToHttp().getRequest<AuthedRequest>();
    if (!req.user) throw new Error('Missing user on request');
    return req.user;
  },
);
