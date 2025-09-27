import { IsEmail, IsOptional, MinLength } from 'class-validator';

export class ResetNewPasswordDto {
  @MinLength(6)
  newPassword: string;

  @IsEmail()
  @IsOptional()
  email: string;

  @IsOptional()
  code: string;
}
