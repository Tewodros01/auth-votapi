import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';

export interface JwtPayload {
  sub: number;
  email: string;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor() {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: process.env.JWT_SECRET || 'fallback-secret',
    });
  }

  validate(payload: unknown): { userId: number; email: string } {
    if (
      payload &&
      typeof payload === 'object' &&
      'sub' in payload &&
      'email' in payload
    ) {
      const validatedPayload = payload as JwtPayload;

      return {
        userId: validatedPayload.sub,
        email: validatedPayload.email,
      };
    }

    throw new UnauthorizedException('Invalid token structure');
  }
}
