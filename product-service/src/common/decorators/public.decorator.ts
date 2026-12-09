import { SetMetadata } from '@nestjs/common';

export const IS_PUBLIC_KEY = 'isPublic';

/** Menandai endpoint agar dilewati RolesGuard (tidak wajib role tertentu). */
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);
