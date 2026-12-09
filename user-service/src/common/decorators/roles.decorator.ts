import { SetMetadata } from '@nestjs/common';
import { UserRole } from '../../users/entities/user.entity';

export const ROLES_KEY = 'roles';

/** Menempelkan metadata role yang diizinkan pada sebuah handler/controller. */
export const Roles = (...roles: UserRole[]) => SetMetadata(ROLES_KEY, roles);
