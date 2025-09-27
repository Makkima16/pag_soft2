import { IsEmail, IsNotEmpty } from 'class-validator';

export class RequestVerificationCodeDto {
  @IsEmail()
  @IsNotEmpty()
  email: string;
}
