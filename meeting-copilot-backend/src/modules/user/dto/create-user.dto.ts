import {
  IsEmail,
  IsString,
  MinLength,
  IsOptional,
  IsObject,
} from 'class-validator';

export class CreateUserDto {
  @IsEmail()
  email: string;

  @IsString()
  @MinLength(8)
  password: string;

  @IsOptional()
  @IsObject()
  profile?: {
    firstName?: string;
    lastName?: string;
    avatar?: string;
    role?: string;
    company?: string;
    industry?: string;
  };
}
