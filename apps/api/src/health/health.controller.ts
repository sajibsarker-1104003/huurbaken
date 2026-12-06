import { Controller, Get, ServiceUnavailableException } from '@nestjs/common';
import { ApiExcludeController } from '@nestjs/swagger';
import { PrismaService } from '../prisma/prisma.service';
import { RedisService } from '../redis/redis.service';

@ApiExcludeController()
@Controller('health')
export class HealthController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
  ) {}

  @Get()
  async check() {
    let db = false;
    try {
      await this.prisma.$queryRaw`SELECT 1`;
      db = true;
    } catch {
      db = false;
    }
    const redis = this.redis.enabled ? await this.redis.ping() : 'disabled';
    const body = { status: db ? 'ok' : 'degraded', db, redis, uptime: Math.round(process.uptime()) };
    if (!db) throw new ServiceUnavailableException(body);
    return body;
  }
}
