import {
  CallHandler,
  ExecutionContext,
  Injectable,
  Logger,
  NestInterceptor,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { Observable } from 'rxjs';

/**
 * LoggingInterceptor
 * Mencatat HTTP method, URL, status code akhir, dan durasi eksekusi (ms).
 * Log ditulis pada event 'finish' sehingga status code sudah final
 * (201, 204, 4xx, 5xx) dan durasi mencakup seluruh proses response.
 */
@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger('HTTP');

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    if (context.getType() !== 'http') {
      return next.handle();
    }

    const http = context.switchToHttp();
    const request = http.getRequest<Request>();
    const response = http.getResponse<Response>();
    const { method, originalUrl } = request;
    const startedAt = Date.now();

    response.once('finish', () => {
      const duration = Date.now() - startedAt;
      this.logger.log(`${method} ${originalUrl} ${response.statusCode} - ${duration}ms`);
    });

    return next.handle();
  }
}
