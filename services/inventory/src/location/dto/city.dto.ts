import { ApiProperty } from '@nestjs/swagger';

export class CreateCityDto {
  @ApiProperty()
  name: string;
  @ApiProperty()
  departmentId: string;
  @ApiProperty({ type: [String] })
  zipCodes: string[];
}

export class UpdateCityDto {
  @ApiProperty({ required: false })
  name?: string;
  @ApiProperty({ required: false })
  departmentId?: string;
  @ApiProperty({ required: false, type: [String] })
  zipCodes?: string[];
}
