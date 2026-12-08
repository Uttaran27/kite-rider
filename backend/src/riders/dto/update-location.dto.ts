import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsLatitude,
  IsLongitude,
  IsMongoId,
  IsOptional,
} from 'class-validator';

export class UpdateLocationDto {
  @ApiProperty({ example: 28.6139 })
  @IsLatitude()
  latitude!: number;

  @ApiProperty({ example: 77.209 })
  @IsLongitude()
  longitude!: number;

  @ApiPropertyOptional({
    description: 'Active delivery id when tracking during a job',
  })
  @IsOptional()
  @IsMongoId()
  deliveryId?: string;
}
