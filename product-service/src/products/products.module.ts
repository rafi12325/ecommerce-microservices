import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { UserServiceClient } from '../common/clients/user-service.client';
import { ProductsController } from './products.controller';
import { ProductsService } from './products.service';

@Module({
  imports: [
    // Timeout 5 detik agar request ke user-service tidak menggantung terlalu lama.
    HttpModule.register({ timeout: 5000 }),
  ],
  controllers: [ProductsController],
  providers: [ProductsService, UserServiceClient],
})
export class ProductsModule {}
