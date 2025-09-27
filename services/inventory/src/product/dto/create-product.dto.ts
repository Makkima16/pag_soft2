import { ApiProperty } from '@nestjs/swagger';

export class CreateProductDto {
  @ApiProperty()
  name: string;
  @ApiProperty({ required: false })
  description?: string;
  @ApiProperty()
  currentStock: number;
  @ApiProperty()
  umbralStock: number;
  @ApiProperty()
  categoryId: string;
  @ApiProperty()
  sku: string;
  @ApiProperty()
  barCode: string;
  @ApiProperty()
  weight: number;
  @ApiProperty()
  dimensions: string;
  @ApiProperty({ default: false })
  fragile?: boolean;
  @ApiProperty({ default: false })
  refrigeration?: boolean;
  @ApiProperty({ default: 'ACTIVE', enum: ['ACTIVE', 'INACTIVE'] })
  status?: string;
  @ApiProperty({ required: false })
  expirationDate?: Date;
  @ApiProperty({ required: false })
  reorderLevel?: number;
  @ApiProperty()
  price: number;
}

export class UpdateProductDto {
  @ApiProperty({ required: false })
  name?: string;
  @ApiProperty({ required: false })
  description?: string;
  @ApiProperty({ required: false })
  currentStock?: number;
  @ApiProperty({ required: false })
  umbralStock?: number;
  @ApiProperty({ required: false })
  categoryId?: string;
  @ApiProperty({ required: false })
  sku?: string;
  @ApiProperty({ required: false })
  barCode?: string;
  @ApiProperty({ required: false })
  weight?: number;
  @ApiProperty({ required: false })
  dimensions?: string;
  @ApiProperty({ required: false })
  fragile?: boolean;
  @ApiProperty({ required: false })
  refrigeration?: boolean;
  @ApiProperty({ required: false, enum: ['ACTIVE', 'INACTIVE'] })
  status?: string;
  @ApiProperty({ required: false })
  expirationDate?: Date;
  @ApiProperty({ required: false })
  reorderLevel?: number;
  @ApiProperty({ required: false })
  price?: number;
}
