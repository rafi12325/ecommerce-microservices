import { Transform } from 'class-transformer';
import { IsEmail, IsIn, IsNotEmpty, IsOptional, IsString, MinLength } from 'class-validator';
import { USER_ROLES, UserRole } from '../entities/user.entity';

export class CreateUserDto {
  @IsString({ message: 'name harus berupa string' })
  @IsNotEmpty({ message: 'name wajib diisi' })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  name: string;

  @IsEmail({}, { message: 'email harus berformat email yang valid' })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim().toLowerCase() : value))
  email: string;

  @IsString({ message: 'password harus berupa string' })
  @MinLength(8, { message: 'password minimal 8 karakter' })
  password: string;

  @IsOptional()
  @IsIn(USER_ROLES, { message: `role harus salah satu dari: ${USER_ROLES.join(', ')}` })
  role: UserRole = 'user';
}
