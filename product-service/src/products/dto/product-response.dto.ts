import { Exclude, Expose, plainToInstance } from 'class-transformer';
import { Product } from '../entities/product.entity';

@Exclude()
export class ProductResponseDto {
  @Expose()
  id: number;

  @Expose()
  name: string;

  @Expose()
  slug: string;

  @Expose()
  category: string;

  @Expose()
  price: number;

  @Expose()
  stock: number;

  @Expose()
  description?: string;

  @Expose()
  createdBy?: number;

  @Expose()
  createdAt: Date;

  static fromEntity(product: Product): ProductResponseDto {
    return plainToInstance(ProductResponseDto, product, { excludeExtraneousValues: true });
  }
}
