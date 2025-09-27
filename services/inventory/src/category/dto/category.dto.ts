import { ApiProperty } from '@nestjs/swagger';

export class CreateCategoryDto {
  @ApiProperty()
  name: string;
}

export class UpdateCategoryDto {
  @ApiProperty({ required: false })
  name?: string;
}
