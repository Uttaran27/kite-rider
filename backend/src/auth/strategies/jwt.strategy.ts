import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';

import { RidersService } from '../../riders/riders.service.js';
import { isTokenIssuedBeforePasswordChange } from '../reset-code.js';

export type JwtPayload = {
  sub: string;
  riderCode: string;
  /** Issued-at, seconds. Added by the JWT library when signing. */
  iat?: number;
};

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    configService: ConfigService,
    private readonly ridersService: RidersService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.getOrThrow<string>('JWT_ACCESS_SECRET'),
    });
  }

  async validate(payload: JwtPayload) {
    const rider = await this.ridersService.findById(payload.sub);
    if (!rider) {
      throw new UnauthorizedException('Rider not found for this token.');
    }
    // A password reset logs out every session that existed before it.
    if (isTokenIssuedBeforePasswordChange(payload.iat, rider.passwordChangedAt)) {
      throw new UnauthorizedException('Session expired. Please log in again.');
    }
    return this.ridersService.toPublicRider(rider);
  }
}
