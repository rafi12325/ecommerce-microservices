import { SetMetadata } from '@nestjs/common';
import { UserRole } from '../constants/roles.constant';

export const ROLES_KEY = 'roles';

/** Menempelkan metadata role yang diizinkan pada sebuah handler/controller. */
export const Roles = (...roles: UserRole[]) => SetMetadata(ROLES_KEY, roles);
