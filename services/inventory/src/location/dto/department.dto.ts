import { ApiProperty } from '@nestjs/swagger';

export class CreateDepartmentDto {
  @ApiProperty()
  name: string;
}

export class UpdateDepartmentDto {
  @ApiProperty({ required: false })
  name?: string;
}
