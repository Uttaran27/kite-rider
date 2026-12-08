import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString, MaxLength, MinLength } from 'class-validator';

export class LoginDto {
  @ApiProperty({
    example: 'sam.carter@example.com',
    description: 'Email address used when the account was created',
  })
  @IsEmail()
  @MaxLength(120)
  identifier!: string;

  @ApiProperty({ example: 'MyPass2026', minLength: 6 })
  @IsString()
  @MinLength(6)
  @MaxLength(72)
  password!: string;
}
