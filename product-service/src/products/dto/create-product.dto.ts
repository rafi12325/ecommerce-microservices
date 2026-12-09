import {
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
  Min,
} from 'class-validator';

export class CreateProductDto {
  @IsString({ message: 'name harus berupa string' })
  @IsNotEmpty({ message: 'name wajib diisi' })
  name: string;

  @IsString({ message: 'slug harus berupa string' })
  @IsNotEmpty({ message: 'slug wajib diisi' })
  slug: string;

  @IsString({ message: 'category harus berupa string' })
  @IsNotEmpty({ message: 'category wajib diisi' })
  category: string;

  @IsNumber({ maxDecimalPlaces: 2 }, { message: 'price harus berupa angka' })
  @IsPositive({ message: 'price harus lebih besar dari 0' })
  price: number;

  @IsInt({ message: 'stock harus berupa bilangan bulat' })
  @Min(0, { message: 'stock minimal 0' })
  stock: number;

  @IsOptional()
  @IsString({ message: 'description harus berupa string' })
  description?: string;

  @IsOptional()
  @IsInt({ message: 'createdBy harus berupa angka (id user)' })
  @Min(1, { message: 'createdBy minimal 1' })
  createdBy?: number;
}
