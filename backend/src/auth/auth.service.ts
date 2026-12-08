import {
  BadRequestException,
  Injectable,
  Logger,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';

import { DeliveriesService } from '../deliveries/deliveries.service.js';
import { RidersService } from '../riders/riders.service.js';
import type { RiderDocument } from '../riders/schemas/rider.schema.js';
import type { PublicRider } from './decorators/current-rider.decorator.js';
import { ForgotPasswordDto } from './dto/forgot-password.dto.js';
import { LoginDto } from './dto/login.dto.js';
import { RegisterDto } from './dto/register.dto.js';
import { ResetPasswordDto } from './dto/reset-password.dto.js';
import {
  generateResetCode,
  isResetCodeUsable,
  RESET_CODE_MAX_ATTEMPTS,
  resetCodeExpiry,
} from './reset-code.js';
import type { JwtPayload } from './strategies/jwt.strategy.js';

const BCRYPT_ROUNDS = 10;

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly ridersService: RidersService,
    private readonly deliveriesService: DeliveriesService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async register(dto: RegisterDto) {
    const passwordHash = await bcrypt.hash(dto.password, BCRYPT_ROUNDS);
    const rider = await this.ridersService.createRider({
      name: dto.name,
      email: dto.email,
      passwordHash,
    });

    // A new rider has no dispatcher yet, so hand out a few demo jobs.
    if (this.configService.get<string>('DEMO_STARTER_JOBS') !== 'false') {
      await this.deliveriesService.createStarterDeliveries(
        rider.id as string,
        rider.riderCode,
      );
    }

    return {
      success: true,
      message: 'Account created. You can log in now.',
      data: { rider: this.ridersService.toPublicRider(rider) },
    };
  }

  async login(dto: LoginDto) {
    const rider = await this.ridersService.findByEmail(dto.identifier);
    if (!rider) {
      throw new UnauthorizedException('Incorrect email or password.');
    }

    const passwordMatches = await bcrypt.compare(
      dto.password,
      rider.passwordHash,
    );
    if (!passwordMatches) {
      throw new UnauthorizedException('Incorrect email or password.');
    }

    const payload: JwtPayload = {
      sub: rider.id as string,
      riderCode: rider.riderCode,
    };

    const expiresIn =
      this.configService.get<string>('JWT_ACCESS_EXPIRES_IN') ?? '15m';

    const accessToken = await this.jwtService.signAsync(payload);

    return {
      success: true,
      message: 'Logged in',
      data: {
        accessToken,
        tokenType: 'Bearer',
        expiresIn,
        rider: this.ridersService.toPublicRider(rider),
      },
    };
  }

  /**
   * Always answers the same way so the endpoint cannot be used to discover
   * which emails have accounts. There is no email provider in this portfolio
   * build, so outside production the code is returned (and logged) for the
   * demo; in production it must be delivered by a real provider.
   */
  async forgotPassword(dto: ForgotPasswordDto) {
    const response: {
      success: true;
      message: string;
      data: { devResetCode?: string };
    } = {
      success: true,
      message:
        'If an account exists for that email, a reset code has been sent.',
      data: {},
    };

    const rider = await this.ridersService.findByEmail(dto.identifier);
    if (!rider) {
      return response;
    }

    const devCode = await this.issueCode(rider);
    if (devCode) {
      response.data.devResetCode = devCode;
    }

    return response;
  }

  async resetPassword(dto: ResetPasswordDto) {
    const invalid = () =>
      new BadRequestException('Invalid or expired reset code.');

    const rider = await this.ridersService.findByEmail(dto.identifier);
    if (!rider || !isResetCodeUsable(rider)) {
      throw invalid();
    }

    // Counts this guess atomically; null means expired or out of attempts.
    const attempt = await this.ridersService.consumeResetAttempt(
      rider.id as string,
      RESET_CODE_MAX_ATTEMPTS,
    );
    if (!attempt?.resetCodeHash) {
      throw invalid();
    }

    const codeMatches = await bcrypt.compare(dto.code, attempt.resetCodeHash);
    if (!codeMatches) {
      throw invalid();
    }

    const passwordHash = await bcrypt.hash(dto.newPassword, BCRYPT_ROUNDS);
    await this.ridersService.setPassword(rider.id as string, passwordHash);

    return {
      success: true,
      message: 'Password updated. Log in with your new password.',
      data: {},
    };
  }

  me(rider: PublicRider) {
    return {
      success: true,
      message: 'Authenticated rider',
      data: { rider },
    };
  }

  /**
   * Creates a reset code for this rider. Returns it only in demo mode (outside
   * production), so the app can show it. Production has no email provider yet,
   * so nothing is returned there. Stored hashed, with a 10 minute lifetime.
   */
  private async issueCode(rider: RiderDocument): Promise<string | undefined> {
    const code = generateResetCode();
    const codeHash = await bcrypt.hash(code, BCRYPT_ROUNDS);

    await this.ridersService.storeResetCode(
      rider.id as string,
      codeHash,
      resetCodeExpiry(),
    );

    if (!this.exposeDevResetCode()) {
      return undefined;
    }

    this.logger.log(`[demo] Reset code for ${rider.riderCode}: ${code}`);
    return code;
  }

  private exposeDevResetCode(): boolean {
    return this.configService.get<string>('NODE_ENV') !== 'production';
  }
}
