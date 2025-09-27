import { ApiProperty } from '@nestjs/swagger';

export class LiveDealerLocationDto {
  @ApiProperty({ example: 'user123', description: 'User ID of the dealer' })
  userId: string;

  @ApiProperty({ example: -34.603722, description: 'Latitude of the dealer' })
  lat: number;

  @ApiProperty({ example: -58.381592, description: 'Longitude of the dealer' })
  lng: number;

  @ApiProperty({
    example: 1678886400000,
    description: 'Timestamp of the last update',
  })
  lastUpdate: number;
}
