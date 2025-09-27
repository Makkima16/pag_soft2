import { ApiProperty } from '@nestjs/swagger';
import { ProductStatus } from '../../../generated/prisma'; // Adjust path as needed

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

  @ApiProperty({ required: false, enum: ProductStatus })
  status?: ProductStatus;

  @ApiProperty({ required: false })
  expirationDate?: Date;

  @ApiProperty({ required: false })
  reorderLevel?: number;

  @ApiProperty({ required: false })
  price?: number;
}
