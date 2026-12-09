import { NotFoundException } from '@nestjs/common';

/** Custom exception khusus product-service: 404 dengan pesan yang konsisten. */
export class ProductNotFoundException extends NotFoundException {
  constructor(productId: number | string) {
    super(`Produk dengan id ${productId} tidak ditemukan`);
  }
}
