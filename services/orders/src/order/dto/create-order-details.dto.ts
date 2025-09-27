import { ApiProperty } from '@nestjs/swagger';

export class CreateOrderDetailDto {
  @ApiProperty({ example: 'order1xyz...', description: 'ID de la orden' })
  orderId: string;

  @ApiProperty({ example: 'prod1xyz...', description: 'ID del producto' })
  productId: string;

  @ApiProperty({ example: 2, description: 'Cantidad' })
  amount: number;

  @ApiProperty({ example: 100.5, description: 'Precio unitario' })
  unitaryPrice: number;
}
