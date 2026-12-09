import { PartialType } from '@nestjs/mapped-types';
import { CreateProductDto } from './create-product.dto';

// Semua field menjadi opsional, aturan validasi tetap diwarisi dari CreateProductDto.
export class UpdateProductDto extends PartialType(CreateProductDto) {}
