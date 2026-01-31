import { createParamDecorator, ExecutionContext } from '@nestjs/common';

export interface ActiveUser {
  userId: number;
  email: string;
  role?: string;
}

export const GetUser = createParamDecorator(
  (
    data: keyof ActiveUser | undefined,
    ctx: ExecutionContext,
  ): ActiveUser | ActiveUser[keyof ActiveUser] | undefined => {
    const request = ctx.switchToHttp().getRequest<{ user: ActiveUser }>();

    const user: ActiveUser | undefined = request.user;

    if (data && user) {
      return user[data];
    }

    return user;
  },
);
