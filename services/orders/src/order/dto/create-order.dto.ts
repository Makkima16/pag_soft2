import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsEmail,
  IsOptional,
  IsArray,
  ValidateNested,
  IsNumber,
  Min,
} from 'class-validator';
import { Type } from 'class-transformer'; // Necesario para la transformación de tipos anidados

// Renamed to avoid conflict
export class OrderDetailInputDto {
  @ApiProperty({ example: 'prod1xyz...', description: 'ID del producto' })
  @IsString()
  productId: string;

  @ApiProperty({ example: 2, description: 'Cantidad' })
  @IsNumber()
  @Min(1) // Asumiendo que la cantidad debe ser al menos 1
  amount: number;

  @ApiProperty({ example: 100.5, description: 'Precio unitario' })
  @IsNumber()
  @Min(0) // Asumiendo que el precio no puede ser negativo
  unitaryPrice: number;
}

export class CreateOrderDto {
  @ApiProperty({
    example: 'cliente@example.com',
    description: 'Email del cliente',
  })
  @IsEmail()
  customerEmail: string;

  @ApiProperty({ example: 'PENDIENTE', description: 'Estado de la orden' })
  @IsString()
  status: string;

  @ApiProperty({
    example: 'Av. Siempreviva 742, Springfield',
    description: 'Dirección de la orden (texto plano)',
  })
  @IsString()
  orderLocation: string;

  @ApiProperty({
    example: 'ORD-001',
    description: 'Código de la orden',
    required: false,
  })
  @IsOptional()
  @IsString()
  code?: string;

  @ApiProperty({ type: [OrderDetailInputDto], required: false })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => OrderDetailInputDto)
  orderDetails?: OrderDetailInputDto[];
}
