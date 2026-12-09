import { PartialType } from '@nestjs/mapped-types';
import { CreateUserDto } from './create-user.dto';

// Semua field menjadi opsional, aturan validasi tetap diwarisi dari CreateUserDto.
export class UpdateUserDto extends PartialType(CreateUserDto) {}
