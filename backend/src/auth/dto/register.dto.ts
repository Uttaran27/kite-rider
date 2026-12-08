import { ApiProperty } from '@nestjs/swagger';
import {
  IsEmail,
  IsNotEmpty,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';

/** At least one letter and one number; length is checked separately. */
export const PASSWORD_PATTERN = /^(?=.*[A-Za-z])(?=.*\d).+$/;
export const PASSWORD_RULE_MESSAGE =
  'Password must be 8-72 characters and include a letter and a number.';

export class RegisterDto {
  @ApiProperty({ example: 'Sam Carter' })
  @IsString()
  @IsNotEmpty()
  @MinLength(2)
  @MaxLength(60)
  name!: string;

  @ApiProperty({ example: 'sam.carter@example.com' })
  @IsEmail()
  @MaxLength(120)
  email!: string;

  @ApiProperty({ example: 'MyPass2026', minLength: 8, maxLength: 72 })
  @IsString()
  @MinLength(8, { message: PASSWORD_RULE_MESSAGE })
  @MaxLength(72, { message: PASSWORD_RULE_MESSAGE })
  @Matches(PASSWORD_PATTERN, { message: PASSWORD_RULE_MESSAGE })
  password!: string;
}
