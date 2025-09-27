import { ApiProperty } from '@nestjs/swagger';

class DistanceDuration {
  @ApiProperty({ example: '10 km' })
  text: string;

  @ApiProperty({ example: 10000 })
  value: number;
}

export class RouteResponseDto {
  @ApiProperty({
    description: 'The distance of the route.',
    type: DistanceDuration,
  })
  distance: DistanceDuration;

  @ApiProperty({
    description: 'The duration of the route.',
    type: DistanceDuration,
  })
  duration: DistanceDuration;

  @ApiProperty({
    description: 'The polyline representing the route.',
    example: 'polyline_string',
  })
  polyline: string;
}

// Previous interface, kept for reference or if needed elsewhere, but DTO is used for Swagger
export interface RouteResponse {
  distance: { text: string; value: number };
  duration: { text: string; value: number };
  polyline: string;
}
