import { Injectable, Logger } from '@nestjs/common';
import type { Lead } from '@prisma/client';

/** Optional email notification through Resend's REST API (no SDK needed). */
@Injectable()
export class NotifyService {
  private readonly logger = new Logger(NotifyService.name);

  async leadCreated(lead: Lead): Promise<void> {
    const key = process.env.RESEND_API_KEY;
    const to = process.env.NOTIFY_TO;
    if (!key || !to) return;
    try {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          from: process.env.NOTIFY_FROM ?? 'Huurbaken <onboarding@resend.dev>',
          to: to.split(',').map((s) => s.trim()),
          subject: `Nieuwe lead: ${lead.city} (${lead.propertyType.toLowerCase()}, ${lead.units}x)`,
          text: [
            `Naam: ${lead.name}`,
            `E-mail: ${lead.email}`,
            `Telefoon: ${lead.phone}`,
            `Type: ${lead.propertyType} | Eenheden: ${lead.units} | Verhuurd: ${lead.currentlyRented}`,
            `Locatie: ${lead.postcode} ${lead.city}`,
            `Huur p/m: ${lead.monthlyRent ?? '-'}`,
            `Taal: ${lead.locale}`,
            `Bericht: ${lead.message ?? '-'}`,
            '',
            '(testdata)',
          ].join('\n'),
        }),
      });
      if (!res.ok) this.logger.warn(`Resend responded ${res.status}`);
    } catch (err) {
      this.logger.warn(`Notification failed: ${(err as Error).message}`);
    }
  }
}
