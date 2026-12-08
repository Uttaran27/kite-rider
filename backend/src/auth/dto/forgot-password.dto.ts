import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, MaxLength } from 'class-validator';

export class ForgotPasswordDto {
  @ApiProperty({ example: 'sam.carter@example.com', description: 'Account email' })
  @IsEmail()
  @MaxLength(120)
  identifier!: string;
}
