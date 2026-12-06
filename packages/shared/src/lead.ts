import { z } from 'zod';

/**
 * Single source of truth for the lead form. Used by the browser (react-hook-form)
 * AND by the NestJS API. Error messages are *codes*, translated in the UI
 * (messages/{nl,en}.json -> form.errors.<code>).
 */
export const PROPERTY_TYPES = ['apartment', 'terraced', 'building', 'other'] as const;
export const RENTED_STATUSES = ['yes', 'partly', 'no'] as const;
export const LOCALES = ['nl', 'en'] as const;

const req = { errorMap: () => ({ message: 'required' }) };

export const leadSchema = z.object({
  name: z.string().trim().min(2, 'required').max(100, 'too_long'),
  email: z.string().trim().toLowerCase().min(1, 'required').email('invalid_email').max(200, 'too_long'),
  phone: z
    .string()
    .trim()
    .min(1, 'required')
    .regex(/^\+?[\d\s().-]{7,20}$/, 'invalid_phone'),
  propertyType: z.enum(PROPERTY_TYPES, req),
  city: z.string().trim().min(2, 'required').max(100, 'too_long'),
  postcode: z.string().trim().min(3, 'required').max(12, 'too_long'),
  units: z
    .number({ invalid_type_error: 'invalid_number', required_error: 'required' })
    .int('invalid_number')
    .min(1, 'invalid_number')
    .max(500, 'invalid_number'),
  currentlyRented: z.enum(RENTED_STATUSES, req),
  monthlyRent: z
    .number({ invalid_type_error: 'invalid_number' })
    .min(0, 'invalid_number')
    .max(1_000_000, 'invalid_number')
    .optional(),
  message: z.string().trim().max(2000, 'too_long').optional(),
  consent: z.literal(true, { errorMap: () => ({ message: 'consent' }) }),
  locale: z.enum(LOCALES),
  /** Honeypot: humans never see/fill this. Bots do. */
  website: z.string().max(200).optional(),
});

export type LeadInput = z.infer<typeof leadSchema>;
export type PropertyType = (typeof PROPERTY_TYPES)[number];
export type RentedStatus = (typeof RENTED_STATUSES)[number];
export type Locale = (typeof LOCALES)[number];
