import { ConflictException } from '@nestjs/common';
import { LeadInput } from '@huurbaken/shared';
import { LeadsService } from './leads.service';

const base: LeadInput = {
  name: 'Test Eigenaar',
  email: 'test@example.com',
  phone: '+31 6 12345678',
  propertyType: 'apartment',
  city: 'Utrecht',
  postcode: '3511 AB',
  units: 2,
  currentlyRented: 'yes',
  consent: true,
  locale: 'nl',
};

function setup(setOnce: boolean | null = true) {
  const prisma = { lead: { create: jest.fn().mockResolvedValue({ id: 'abc' }) } };
  const redis = { setOnce: jest.fn().mockResolvedValue(setOnce) };
  const notify = { leadCreated: jest.fn().mockResolvedValue(undefined) };
  const svc = new LeadsService(prisma as never, redis as never, notify as never);
  return { svc, prisma, redis, notify };
}

describe('LeadsService', () => {
  it('stores a valid lead and notifies', async () => {
    const { svc, prisma, notify } = setup();
    await expect(svc.create(base, '1.2.3.4')).resolves.toEqual({ ok: true, id: 'abc' });
    expect(prisma.lead.create).toHaveBeenCalledTimes(1);
    expect(prisma.lead.create.mock.calls[0][0].data.propertyType).toBe('APARTMENT');
    expect(notify.leadCreated).toHaveBeenCalled();
  });

  it('silently discards honeypot submissions', async () => {
    const { svc, prisma } = setup();
    await expect(svc.create({ ...base, website: 'http://spam' }, 'ip')).resolves.toEqual({ ok: true });
    expect(prisma.lead.create).not.toHaveBeenCalled();
  });

  it('rejects duplicates inside the window', async () => {
    const { svc, prisma } = setup(false);
    await expect(svc.create(base, 'ip')).rejects.toBeInstanceOf(ConflictException);
    expect(prisma.lead.create).not.toHaveBeenCalled();
  });

  it('fails open when Redis is unavailable', async () => {
    const { svc, prisma } = setup(null);
    await svc.create(base, 'ip');
    expect(prisma.lead.create).toHaveBeenCalled();
  });
});
