import { ApiProperty } from '@nestjs/swagger';
import { IsString } from 'class-validator';

export class GeocodeAddressDto {
  @ApiProperty({
    description: 'The address to geocode',
    example: '1600 Amphitheatre Parkway, Mountain View, CA',
  })
  @IsString()
  address: string;
}
