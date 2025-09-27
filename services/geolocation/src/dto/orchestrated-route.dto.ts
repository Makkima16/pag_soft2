import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty } from 'class-validator';

export class OrchestratedRouteRequestDto {
  @ApiProperty({
    description: 'The ID of the order, used to fetch the destination address.',
    example: 'clxko2b0u0000qjrs9z7y3z8x',
  })
  @IsString()
  @IsNotEmpty()
  orderId: string;

  @ApiProperty({
    description: 'The ID of the warehouse, used to fetch the origin address.',
    example: 'clxko3g7v0001qjrsb4h2d3e9',
  })
  @IsString()
  @IsNotEmpty()
  warehouseId: string;
}
