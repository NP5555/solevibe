import { SetMetadata } from '@nestjs/common';

export type Role = 'CUSTOMER' | 'GUEST' | 'ADMIN' | 'MANAGER' | 'SUPPORT' | 'WAREHOUSE';
export const ROLES_KEY = 'roles';
export const Roles = (...roles: Role[]) => SetMetadata(ROLES_KEY, roles);

/** Roles allowed to access CRM staff endpoints. */
export const CRM_STAFF_ROLES: Role[] = ['ADMIN', 'MANAGER', 'SUPPORT', 'WAREHOUSE'];
