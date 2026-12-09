import { Type } from 'class-transformer';
import { IsNumber, IsOptional, IsString, Min } from 'class-validator';

export class FilterProductDto {
  // Contoh: /products?category=electronics
  @IsOptional()
  @IsString({ message: 'category harus berupa string' })
  category?: string;

  // Contoh: /products?minPrice=10000 -> string query dikonversi menjadi number.
  @IsOptional()
  @Type(() => Number)
  @IsNumber({}, { message: 'minPrice harus berupa angka' })
  @Min(0, { message: 'minPrice tidak boleh negatif' })
  minPrice?: number;
}
