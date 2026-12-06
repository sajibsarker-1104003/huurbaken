import { CanActivate, ExecutionContext, HttpException, HttpStatus, Injectable } from '@nestjs/common';
import type { Request } from 'express';
import { RedisService } from '../redis/redis.service';

/** Max N requests per IP per 60s window (Redis fixed window). */
@Injectable()
export class RateLimitGuard implements CanActivate {
  constructor(private readonly redis: RedisService) {}

  async canActivate(ctx: ExecutionContext): Promise<boolean> {
    const req = ctx.switchToHttp().getRequest<Request>();
    const limit = Number(process.env.RATE_LIMIT_PER_MINUTE ?? 5);
    const count = await this.redis.incrWithTtl(`rl:leads:${req.ip}`, 60);
    if (count !== null && count > limit) {
      throw new HttpException({ message: 'rate_limited' }, HttpStatus.TOO_MANY_REQUESTS);
    }
    return true;
  }
}
