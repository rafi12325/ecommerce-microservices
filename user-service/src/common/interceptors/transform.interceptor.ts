import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { HTTP_CODE_METADATA } from '@nestjs/common/constants';
import { HttpStatus } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Request, Response } from 'express';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

export interface ApiResponse<T> {
  statusCode: number;
  message: string;
  data: T;
  timestamp: string;
}

/**
 * TransformInterceptor
 * Membungkus response sukses menjadi:
 * { statusCode, message: 'Success', data, timestamp }
 * Response 204 No Content dibiarkan tanpa body sesuai HTTP spec.
 */
@Injectable()
export class TransformInterceptor<T> implements NestInterceptor<T, ApiResponse<T> | undefined> {
  constructor(private readonly reflector: Reflector = new Reflector()) {}

  intercept(
    context: ExecutionContext,
    next: CallHandler<T>,
  ): Observable<ApiResponse<T> | undefined> {
    const response = context.switchToHttp().getResponse<Response>();
    const statusCode = this.resolveStatusCode(context, response);

    return next.handle().pipe(
      map((data) => {
        if (statusCode === HttpStatus.NO_CONTENT) {
          return undefined;
        }

        return {
          statusCode,
          message: 'Success',
          data,
          timestamp: new Date().toISOString(),
        };
      }),
    );
  }

  /** Menentukan status code final dari @HttpCode(), atau default per method HTTP. */
  private resolveStatusCode(context: ExecutionContext, response: Response): number {
    const httpCode = this.reflector.get<number | undefined>(
      HTTP_CODE_METADATA,
      context.getHandler(),
    );

    if (httpCode) {
      return httpCode;
    }

    if (response.statusCode !== HttpStatus.OK) {
      return response.statusCode;
    }

    const request = context.switchToHttp().getRequest<Request>();
    return request.method === 'POST' ? HttpStatus.CREATED : HttpStatus.OK;
  }
}