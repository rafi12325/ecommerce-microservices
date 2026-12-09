import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Request } from 'express';
import { UserRole } from '../../users/entities/user.entity';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator';
import { ROLES_KEY } from '../decorators/roles.decorator';

/**
 * RolesGuard
 * - Membaca role user dari header `x-user-role`.
 * - Membandingkan dengan metadata `@Roles(...)` pada handler/controller.
 * - Jika metadata kosong / endpoint @Public() -> lolos.
 * - Jika header tidak ada -> 403 Forbidden.
 * - Jika role tidak sesuai -> 403 Forbidden.
 */
@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) {
      return true;
    }

    const requiredRoles = this.reflector.getAllAndOverride<UserRole[] | undefined>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    // Endpoint tanpa @Roles() cukup dibuka untuk semua role yang terautentikasi.
    if (!requiredRoles || requiredRoles.length === 0) {
      return true;
    }

    const request = context.switchToHttp().getRequest<Request>();
    const roleHeader = request.headers['x-user-role'];
    const userRole = Array.isArray(roleHeader) ? roleHeader[0] : roleHeader;

    if (!userRole) {
      throw new ForbiddenException(
        'Akses ditolak: header x-user-role tidak ditemukan',
      );
    }

    if (!requiredRoles.includes(userRole as UserRole)) {
      throw new ForbiddenException(
        `Akses ditolak: endpoint ini hanya untuk role [${requiredRoles.join(', ')}], role Anda '${userRole}'`,
      );
    }

    return true;
  }
}
