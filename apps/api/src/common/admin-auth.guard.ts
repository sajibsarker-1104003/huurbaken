import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import type { Request } from 'express';

/**
 * Simple API-key guard for admin endpoints.
 * Header: X-Admin-Key: <ADMIN_API_KEY>
 * For demo / challenge purposes. In production use proper auth (JWT, sessions, etc.).
 */
@Injectable()
export class AdminAuthGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest<Request>();
    const key = req.headers['x-admin-key'];
    const expected = process.env.ADMIN_API_KEY;

    if (!expected || expected.length < 8) {
      // Fail closed if not configured
      throw new UnauthorizedException('Admin not configured');
    }

    if (typeof key !== 'string' || key !== expected) {
      throw new UnauthorizedException('Invalid or missing admin key');
    }
    return true;
  }
}
