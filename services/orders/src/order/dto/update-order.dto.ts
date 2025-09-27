import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsOptional, IsString, IsDateString } from 'class-validator'; // Removed ValidateNested and Type as OrderLocationDto is no longer a nested object here

export class UpdateOrderDto {
  @ApiPropertyOptional({
    example: '2024-07-21T12:00:00Z',
    description: 'Date of the order',
  })
  @IsOptional()
  @IsDateString()
  date?: Date;

  @ApiPropertyOptional({
    example: 'Shipped',
    description: 'Status of the order',
  })
  @IsOptional()
  @IsString()
  status?: string;

  @ApiPropertyOptional({
    example: '456 Oak St, Othertown, USA',
    description: 'Destination address for the order',
  })
  @IsOptional()
  @IsString()
  destinationAddress?: string;

  @ApiPropertyOptional({
    example: 'Warehouse B, 789 Industrial Park, Othertown, USA',
    description: 'Origin address for the order',
  })
  @IsOptional()
  @IsString()
  originAddress?: string;

  @ApiPropertyOptional({
    example: 'dealer456',
    description: 'Dealer ID assigned to the order',
  })
  @IsOptional()
  @IsString()
  dealerId?: string;

  @ApiPropertyOptional({
    example: 'newcustomer@example.com',
    description: 'Email of the customer',
  })
  @IsOptional()
  @IsEmail()
  customerEmail?: string;

  @ApiPropertyOptional({
    example: 'ORD-002',
    description: 'Unique code for the order',
  })
  @IsOptional()
  @IsString()
  code?: string;

  @ApiPropertyOptional({
    example: 'Calle Falsa 123, Ciudad Nueva', // Example of a string address
    description: 'Current location of the order (plain text address)',
  })
  @IsOptional()
  @IsString() // Ensure it's validated as a string
  orderLocation?: string; // Changed type to string

  @ApiPropertyOptional({
    example:
      '[{\"productId\": \"prod789\", \"quantity\": 1, \"price\": 50.00}]',
    description: 'Details of the products in the order',
  })
  @IsOptional()
  orderDetails?: any[]; // You might want to create a specific DTO for order details update
}
