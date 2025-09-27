import { ApiProperty } from '@nestjs/swagger';

export class CreateDealerAssignmentDto {
  @ApiProperty({ example: 'order1xyz...', description: 'ID de la orden' })
  orderId: string;

  @ApiProperty({
    example: 'dealer1xyz...',
    description: 'ID del repartidor',
    required: false,
  })
  dealerId?: string; // Hacer dealerId opcional

  @ApiProperty({
    example: '2025-05-18T18:00:00.000Z',
    description: 'Fecha de asignación',
  })
  date: Date;

  @ApiProperty({ example: 'ASIGNADO', description: 'Estado de la asignación' })
  status: string;
}
