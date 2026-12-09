import { ConflictException, Injectable } from '@nestjs/common';
import { UserServiceClient } from '../common/clients/user-service.client';
import { ProductNotFoundException } from '../common/exceptions/product-not-found.exception';
import { CreateProductDto } from './dto/create-product.dto';
import { FilterProductDto } from './dto/filter-product.dto';
import { ProductResponseDto } from './dto/product-response.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { Product } from './entities/product.entity';

/**
 * ProductsService
 * Penyimpanan data in-memory (array) agar studi kasus tidak bergantung pada database.
 * Data akan hilang setiap service di-restart.
 */
@Injectable()
export class ProductsService {
  private readonly products: Product[] = [];
  private nextId = 1;

  constructor(private readonly userServiceClient: UserServiceClient) {
    this.seed();
  }

  findAll(filterProductDto: FilterProductDto): ProductResponseDto[] {
    const category = filterProductDto.category?.trim().toLowerCase();
    const minPrice = filterProductDto.minPrice;

    return this.products
      .filter((product) => (category ? product.category.toLowerCase() === category : true))
      .filter((product) => (minPrice === undefined ? true : product.price >= minPrice))
      .map((product) => ProductResponseDto.fromEntity(product));
  }

  findOne(id: number): ProductResponseDto {
    return ProductResponseDto.fromEntity(this.findEntityOrFail(id));
  }

  async create(createProductDto: CreateProductDto): Promise<ProductResponseDto> {
    const slug = createProductDto.slug.trim().toLowerCase();

    // Validasi slug unik -> 409 Conflict.
    this.assertSlugAvailable(slug);

    // Jika createdBy dikirim, pastikan user tersebut ada di user-service.
    if (createProductDto.createdBy !== undefined) {
      await this.userServiceClient.ensureUserExists(createProductDto.createdBy);
    }

    const product = new Product({
      id: this.nextId++,
      name: createProductDto.name,
      slug,
      category: createProductDto.category,
      price: createProductDto.price,
      stock: createProductDto.stock,
      description: createProductDto.description,
      createdBy: createProductDto.createdBy,
      createdAt: new Date(),
    });

    this.products.push(product);
    return ProductResponseDto.fromEntity(product);
  }

  async update(id: number, updateProductDto: UpdateProductDto): Promise<ProductResponseDto> {
    const product = this.findEntityOrFail(id);

    if (updateProductDto.slug !== undefined) {
      const slug = updateProductDto.slug.trim().toLowerCase();
      this.assertSlugAvailable(slug, id);
      product.slug = slug;
    }

    if (updateProductDto.createdBy !== undefined) {
      await this.userServiceClient.ensureUserExists(updateProductDto.createdBy);
      product.createdBy = updateProductDto.createdBy;
    }

    if (updateProductDto.name !== undefined) {
      product.name = updateProductDto.name;
    }
    if (updateProductDto.category !== undefined) {
      product.category = updateProductDto.category;
    }
    if (updateProductDto.price !== undefined) {
      product.price = updateProductDto.price;
    }
    if (updateProductDto.stock !== undefined) {
      product.stock = updateProductDto.stock;
    }
    if (updateProductDto.description !== undefined) {
      product.description = updateProductDto.description;
    }

    return ProductResponseDto.fromEntity(product);
  }

  remove(id: number): void {
    const index = this.products.findIndex((product) => product.id === id);

    if (index === -1) {
      throw new ProductNotFoundException(id);
    }

    this.products.splice(index, 1);
  }

  private findEntityOrFail(id: number): Product {
    const product = this.products.find((item) => item.id === id);

    if (!product) {
      throw new ProductNotFoundException(id);
    }

    return product;
  }

  private assertSlugAvailable(slug: string, currentId?: number): void {
    const duplicated = this.products.some(
      (product) => product.slug === slug && product.id !== currentId,
    );

    if (duplicated) {
      throw new ConflictException(`Slug '${slug}' sudah digunakan produk lain`);
    }
  }

  /** Data awal supaya endpoint bisa langsung dicoba. */
  private seed(): void {
    const now = Date.now();

    this.products.push(
      new Product({
        id: this.nextId++,
        name: 'Headphone Bluetooth X1',
        slug: 'headphone-bluetooth-x1',
        category: 'electronics',
        price: 750000,
        stock: 25,
        description: 'Headphone wireless dengan noise cancelling.',
        createdBy: 1,
        createdAt: new Date(now - 7_200_000),
      }),
      new Product({
        id: this.nextId++,
        name: 'Laptop Ultrabook 14 inci',
        slug: 'laptop-ultrabook-14',
        category: 'electronics',
        price: 12_500_000,
        stock: 5,
        description: 'Laptop ringan untuk produktivitas harian.',
        createdBy: 1,
        createdAt: new Date(now - 5_400_000),
      }),
      new Product({
        id: this.nextId++,
        name: 'Kaos Olahraga Dryfit',
        slug: 'kaos-olahraga-dryfit',
        category: 'fashion',
        price: 150000,
        stock: 100,
        description: 'Bahan dryfit, tersedia berbagai ukuran.',
        createdBy: 2,
        createdAt: new Date(now - 3_600_000),
      }),
      new Product({
        id: this.nextId++,
        name: 'Kopi Arabika 250 gram',
        slug: 'kopi-arabika-250-gram',
        category: 'food',
        price: 85000,
        stock: 40,
        description: 'Biji kopi arabika single origin, medium roast.',
        createdBy: 1,
        createdAt: new Date(now - 1_800_000),
      }),
    );
  }
}
