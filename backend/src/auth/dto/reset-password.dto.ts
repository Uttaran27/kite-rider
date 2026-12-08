import { ApiProperty } from '@nestjs/swagger';
import {
  IsEmail,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';

import { PASSWORD_PATTERN, PASSWORD_RULE_MESSAGE } from './register.dto.js';

export class ResetPasswordDto {
  @ApiProperty({ example: 'sam.carter@example.com', description: 'Account email' })
  @IsEmail()
  @MaxLength(120)
  identifier!: string;

  @ApiProperty({ example: '482913', description: '6-digit reset code' })
  @IsString()
  @Matches(/^\d{6}$/, { message: 'Reset code must be 6 digits.' })
  code!: string;

  @ApiProperty({ example: 'NewPass2026', minLength: 8, maxLength: 72 })
  @IsString()
  @MinLength(8, { message: PASSWORD_RULE_MESSAGE })
  @MaxLength(72, { message: PASSWORD_RULE_MESSAGE })
  @Matches(PASSWORD_PATTERN, { message: PASSWORD_RULE_MESSAGE })
  newPassword!: string;
}
