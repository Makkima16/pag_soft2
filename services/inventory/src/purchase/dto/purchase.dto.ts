import { ApiProperty } from '@nestjs/swagger';

export class CreatePurchaseDto {
  @ApiProperty()
  providerId: string;
  @ApiProperty()
  purchaseDate: Date;
  @ApiProperty()
  unitaryPrice: number;
}

export class UpdatePurchaseDto {
  @ApiProperty({ required: false })
  providerId?: string;
  @ApiProperty({ required: false })
  purchaseDate?: Date;
  @ApiProperty({ required: false })
  unitaryPrice?: number;
}
