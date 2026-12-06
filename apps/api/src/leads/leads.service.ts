import { ConflictException, Injectable, Logger } from '@nestjs/common';
import { LeadInput } from '@huurbaken/shared';
import { createHash } from 'crypto';
import { PrismaService } from '../prisma/prisma.service';
import { RedisService } from '../redis/redis.service';
import { NotifyService } from './notify.service';

const sha = (s: string) => createHash('sha256').update(s).digest('hex');

@Injectable()
export class LeadsService {
  private readonly logger = new Logger(LeadsService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
    private readonly notify: NotifyService,
  ) {}

  async create(input: LeadInput, ip: string) {
    // 1. Honeypot: pretend success so bots learn nothing.
    if (input.website && input.website.trim() !== '') {
      this.logger.warn('Honeypot triggered, lead discarded');
      return { ok: true };
    }

    // 2. Duplicate protection: same email+phone within the window.
    const windowSec = Number(process.env.DUPLICATE_WINDOW_SECONDS ?? 600);
    const digits = input.phone.replace(/\D/g, '');
    const first = await this.redis.setOnce(`dup:${sha(`${input.email}|${digits}`)}`, windowSec);
    if (first === false) throw new ConflictException({ message: 'duplicate' });

    // 3. Persist.
    const lead = await this.prisma.lead.create({
      data: {
        name: input.name,
        email: input.email,
        phone: input.phone,
        propertyType: input.propertyType.toUpperCase() as 'APARTMENT' | 'TERRACED' | 'BUILDING' | 'OTHER',
        city: input.city,
        postcode: input.postcode,
        units: input.units,
        currentlyRented: input.currentlyRented.toUpperCase() as 'YES' | 'PARTLY' | 'NO',
        monthlyRent: input.monthlyRent !== undefined ? Math.round(input.monthlyRent) : null,
        message: input.message || null,
        locale: input.locale,
        ipHash: ip ? sha(`${ip}${process.env.IP_HASH_SALT ?? ''}`) : null,
      },
    });

    // 4. Notify (never blocks or fails the request: the lead is already safe in Postgres).
    void this.notify.leadCreated(lead);

    this.logger.log(`Lead ${lead.id} stored (${input.locale}, ${input.city})`);
    return { ok: true, id: lead.id };
  }
}
