import { ApiProperty } from '@nestjs/swagger';
import { WarehouseStatus } from '../entity/warehouse.entity';

export class CreateWarehouseDto {
  @ApiProperty()
  name: string;
  @ApiProperty()
  address: string;
  @ApiProperty()
  cityId: string;
  @ApiProperty()
  managerId: string;
  @ApiProperty()
  capacityM2: number;
  @ApiProperty({ enum: WarehouseStatus, default: WarehouseStatus.ACTIVE })
  status?: WarehouseStatus;
  @ApiProperty()
  lat: number;
  @ApiProperty()
  long: number;
}

export class UpdateWarehouseDto {
  @ApiProperty({ required: false })
  name?: string;
  @ApiProperty({ required: false })
  address?: string;
  @ApiProperty({ required: false })
  cityId?: string;
  @ApiProperty({ required: false })
  managerId?: string;
  @ApiProperty({ required: false })
  capacityM2?: number;
  @ApiProperty({ required: false, enum: WarehouseStatus })
  status?: WarehouseStatus;
  @ApiProperty({ required: false })
  lat?: number;
  @ApiProperty({ required: false })
  long?: number;
}
