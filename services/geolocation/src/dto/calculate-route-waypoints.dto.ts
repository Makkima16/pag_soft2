import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsArray, IsString, IsOptional } from 'class-validator';

export class CalculateRouteWaypointsDto {
  @ApiProperty({
    description:
      'Dirección completa de origen (puede incluir calle, número, barrio, ciudad, etc.)',
    example: 'Calle 84 #54-123, Barranquilla, Atlántico, Colombia',
  })
  @IsString()
  origin: string;

  @ApiProperty({
    description:
      'Dirección completa de destino (puede incluir calle, número, barrio, ciudad, etc.)',
    example: 'Cra. 7 #32-16, Bogotá, Cundinamarca, Colombia',
  })
  @IsString()
  destination: string;

  @ApiPropertyOptional({
    description:
      'Arreglo de direcciones completas para los puntos intermedios (waypoints)',
    example: [
      'Av. El Poblado #10-50, Medellín, Antioquia, Colombia',
      'Calle 5 #45-67, Cali, Valle del Cauca, Colombia',
    ],
    type: [String],
    required: false,
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  waypoints?: string[];
}
