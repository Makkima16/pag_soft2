import { ApiProperty } from '@nestjs/swagger';

export class CreateProviderDto {
  @ApiProperty()
  name: string;
  @ApiProperty()
  email: string;
  @ApiProperty()
  telephone: string;
}

export class UpdateProviderDto {
  @ApiProperty({ required: false })
  name?: string;
  @ApiProperty({ required: false })
  email?: string;
  @ApiProperty({ required: false })
  telephone?: string;
}
