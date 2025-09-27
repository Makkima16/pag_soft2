import { ApiProperty } from '@nestjs/swagger';

export class CalculateRouteDto {
  @ApiProperty({
    description: 'The starting point for the route calculation.',
    example: 'Times Square, New York, NY',
  })
  origin: string;

  @ApiProperty({
    description: 'The destination point for the route calculation.',
    example: 'Empire State Building, New York, NY',
  })
  destination: string;
}
