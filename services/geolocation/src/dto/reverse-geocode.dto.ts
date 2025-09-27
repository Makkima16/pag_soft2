import { ApiProperty } from '@nestjs/swagger';
import { IsLatitude, IsLongitude } from 'class-validator';

export class ReverseGeocodeDto {
  @ApiProperty({ description: 'Latitude of the location', example: 40.7128 })
  @IsLatitude()
  lat: number;

  @ApiProperty({ description: 'Longitude of the location', example: -74.006 })
  @IsLongitude()
  lng: number;
}
