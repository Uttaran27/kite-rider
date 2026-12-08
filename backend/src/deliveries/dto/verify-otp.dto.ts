import { ApiProperty } from '@nestjs/swagger';
import { IsString, Length } from 'class-validator';

export class VerifyOtpDto {
  @ApiProperty({ example: '1234', description: 'Customer OTP (demo seed uses 1234)' })
  @IsString()
  @Length(4, 8)
  otp!: string;
}
