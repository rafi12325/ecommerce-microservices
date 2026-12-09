import { HttpService } from '@nestjs/axios';
import {
  BadGatewayException,
  BadRequestException,
  Injectable,
  Logger,
} from '@nestjs/common';
import { AxiosError } from 'axios';
import { firstValueFrom } from 'rxjs';

interface UserPayload {
  id: number;
  name: string;
  email: string;
  role: string;
}

interface UserServiceEnvelope {
  statusCode: number;
  message: string;
  data: UserPayload | null;
  timestamp: string;
}

/**
 * UserServiceClient
 * Komunikasi antar-service (product-service -> user-service) memakai HTTP GET.
 * Dipakai untuk memastikan `createdBy` benar-benar ada sebelum produk disimpan.
 */
@Injectable()
export class UserServiceClient {
  private readonly logger = new Logger(UserServiceClient.name);
  private readonly baseUrl = process.env.USER_SERVICE_URL ?? 'http://localhost:3001';

  constructor(private readonly httpService: HttpService) {}

  async ensureUserExists(userId: number): Promise<void> {
    const url = `${this.baseUrl}/users/${userId}`;

    try {
      const response = await firstValueFrom(
        this.httpService.get<UserServiceEnvelope>(url),
      );
      const user = response.data?.data;

      if (!user) {
        throw new BadRequestException(
          `User dengan id ${userId} tidak ditemukan di user-service`,
        );
      }

      this.logger.log(`createdBy=${userId} terverifikasi (${user.email})`);
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }

      const axiosError = error as AxiosError;

      if (axiosError.isAxiosError) {
        // user-service membalas 404 -> data createdBy tidak valid (400 Bad Request).
        if (axiosError.response?.status === 404) {
          throw new BadRequestException(
            `User dengan id ${userId} tidak ditemukan di user-service`,
          );
        }

        throw new BadGatewayException(
          `Gagal memverifikasi user id ${userId} ke user-service (status ${
            axiosError.response?.status ?? 'tidak ada respons'
          })`,
        );
      }

      throw error;
    }
  }
}
