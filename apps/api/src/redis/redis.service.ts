import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import Redis from 'ioredis';

/**
 * Thin wrapper that FAILS OPEN: if Redis is down or not configured, spam protection
 * degrades (returns null) but a real owner can still submit their details.
 */
@Injectable()
export class RedisService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(RedisService.name);
  private client: Redis | null = null;

  onModuleInit() {
    const url = process.env.REDIS_URL;
    if (!url) {
      this.logger.warn('REDIS_URL not set: rate limiting & duplicate protection disabled');
      return;
    }
    this.client = new Redis(url, {
      maxRetriesPerRequest: 1,
      connectTimeout: 5000,
      enableOfflineQueue: false,
    });
    this.client.on('error', (e) => this.logger.error(`Redis error: ${e.message}`));
  }

  async onModuleDestroy() {
    await this.client?.quit().catch(() => undefined);
  }

  /** Fixed-window counter. Returns the new count, or null if Redis is unavailable. */
  async incrWithTtl(key: string, ttlSeconds: number): Promise<number | null> {
    if (!this.client) return null;
    try {
      const n = await this.client.incr(key);
      if (n === 1) await this.client.expire(key, ttlSeconds);
      return n;
    } catch {
      return null;
    }
  }

  /** SET NX EX. true = first time, false = already existed, null = Redis unavailable. */
  async setOnce(key: string, ttlSeconds: number): Promise<boolean | null> {
    if (!this.client) return null;
    try {
      return (await this.client.set(key, '1', 'EX', ttlSeconds, 'NX')) === 'OK';
    } catch {
      return null;
    }
  }

  async ping(): Promise<boolean> {
    if (!this.client) return false;
    try {
      return (await this.client.ping()) === 'PONG';
    } catch {
      return false;
    }
  }

  get enabled() {
    return this.client !== null;
  }
}
