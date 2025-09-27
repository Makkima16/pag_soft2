import { IsNotEmpty, IsString, IsArray, ArrayNotEmpty } from 'class-validator';

export class CreatePermissionDto {
  @IsNotEmpty()
  @IsString()
  access: string;

  @IsArray()
  @ArrayNotEmpty()
  methods: string[];
}
