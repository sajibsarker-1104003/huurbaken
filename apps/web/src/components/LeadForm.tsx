'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useLocale, useTranslations } from 'next-intl';
import { leadSchema, PROPERTY_TYPES, RENTED_STATUSES, type LeadInput, type Locale } from '@huurbaken/shared';
import { Link } from '@/i18n/navigation';
import { API_URL, WEB3FORMS_KEY } from '@/lib/site';

type Status = 'idle' | 'submitting' | 'success' | 'error';
const KNOWN = ['required', 'invalid_email', 'invalid_phone', 'invalid_number', 'too_long', 'consent'];

/** Returns null on success, otherwise an error code. */
async function sendToApi(data: LeadInput): Promise<string | null> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 50_000); // free-tier cold starts can take ~30-60s
  try {
    const res = await fetch(`${API_URL}/leads`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
      signal: ctrl.signal,
    });
    if (res.ok) return null;
    if (res.status === 429) return 'rate_limited';
    if (res.status === 409) return 'duplicate';
    if (res.status === 400) return 'generic';
    return 'server';
  } catch {
    return 'network';
  } finally {
    clearTimeout(timer);
  }
}

/** Safety net so a lead is never lost when the API is unreachable (optional, needs a public key). */
async function sendToFallback(data: LeadInput): Promise<boolean> {
  if (!WEB3FORMS_KEY) return false;
  try {
    const res = await fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ access_key: WEB3FORMS_KEY, subject: 'Huurbaken lead (fallback, test data)', ...data }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

function Field({ id, label, error, hint, optional, children }: { id: string; label: string; error?: string; hint?: string; optional?: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="field-label">
        {label}
        {optional && <span className="ml-1.5 font-normal text-ink-soft">({optional})</span>}
      </label>
      {children}
      {hint && !error && <p id={`${id}-hint`} className="mt-1.5 text-sm text-ink-soft">{hint}</p>}
      {error && <p id={`${id}-error`} className="field-error">{error}</p>}
    </div>
  );
}

export function LeadForm() {
  const t = useTranslations('form');
  const locale = useLocale() as Locale;
  const [status, setStatus] = useState<Status>('idle');
  const [slow, setSlow] = useState(false);
  const [errorCode, setErrorCode] = useState<string | null>(null);
  const successRef = useRef<HTMLDivElement>(null);
  const alertRef = useRef<HTMLDivElement>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitted },
  } = useForm<LeadInput>({
    resolver: zodResolver(leadSchema),
    mode: 'onTouched',
    defaultValues: { locale, website: '' },
  });

  useEffect(() => {
    if (status === 'success') successRef.current?.focus();
    if (status === 'error') alertRef.current?.focus();
  }, [status]);

  const msg = (m?: string) => (m ? t(`errors.${KNOWN.includes(m) ? m : 'required'}`) : undefined);
  const ariaFor = (name: keyof LeadInput, hint = false) => ({
    'aria-invalid': errors[name] ? (true as const) : undefined,
    'aria-describedby': errors[name] ? `${name}-error` : hint ? `${name}-hint` : undefined,
  });

  const onSubmit = handleSubmit(async (values) => {
    setStatus('submitting');
    setErrorCode(null);
    const wake = setTimeout(() => setSlow(true), 5000);
    const payload: LeadInput = { ...values, locale };
    let code = await sendToApi(payload);
    if (code === 'network' || code === 'server') {
      if (await sendToFallback(payload)) code = null;
    }
    clearTimeout(wake);
    setSlow(false);
    if (code) {
      setErrorCode(code);
      setStatus('error');
    } else {
      setStatus('success');
      reset({ locale, website: '' });
    }
  });

  if (status === 'success') {
    return (
      <div ref={successRef} tabIndex={-1} role="status" className="rounded-lg border border-moss/30 bg-moss-wash p-8 outline-none">
        <svg className="h-10 w-10 text-moss" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="12" cy="12" r="10" />
          <path d="m8 12.5 2.8 2.8L16 9.5" />
        </svg>
        <h3 className="mt-4 text-2xl">{t('success.title')}</h3>
        <p className="mt-2 max-w-prose text-ink-soft">{t('success.text')}</p>
        <button type="button" className="btn btn-dark mt-6" onClick={() => setStatus('idle')}>
          {t('success.again')}
        </button>
      </div>
    );
  }

  const busy = status === 'submitting';
  const errorCount = Object.keys(errors).length;

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5" aria-busy={busy}>
      {/* Honeypot: invisible to people and assistive tech, irresistible to bots. */}
      <div aria-hidden="true" style={{ position: 'absolute', left: '-10000px', width: 1, height: 1, overflow: 'hidden' }}>
        <label htmlFor="website">Website</label>
        <input id="website" type="text" tabIndex={-1} autoComplete="off" {...register('website')} />
      </div>

      {isSubmitted && errorCount > 0 && (
        <p role="alert" className="rounded-md border border-brick/40 bg-[#FDECEA] px-4 py-3 text-sm font-semibold text-brick">
          {t('errorSummary')}
        </p>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="name" label={t('name')} error={msg(errors.name?.message)}>
          <input id="name" className="field" autoComplete="name" {...ariaFor('name')} {...register('name')} />
        </Field>
        <Field id="email" label={t('email')} error={msg(errors.email?.message)}>
          <input id="email" type="email" inputMode="email" className="field" autoComplete="email" {...ariaFor('email')} {...register('email')} />
        </Field>
        <Field id="phone" label={t('phone')} error={msg(errors.phone?.message)}>
          <input id="phone" type="tel" inputMode="tel" className="field" autoComplete="tel" {...ariaFor('phone')} {...register('phone')} />
        </Field>
        <Field id="propertyType" label={t('propertyType')} error={msg(errors.propertyType?.message)}>
          <select id="propertyType" className="field" defaultValue="" {...ariaFor('propertyType')} {...register('propertyType')}>
            <option value="" disabled>{t('choose')}</option>
            {PROPERTY_TYPES.map((p) => (
              <option key={p} value={p}>{t(`propertyTypes.${p}`)}</option>
            ))}
          </select>
        </Field>
        <Field id="postcode" label={t('postcode')} error={msg(errors.postcode?.message)}>
          <input id="postcode" className="field" autoComplete="postal-code" {...ariaFor('postcode')} {...register('postcode')} />
        </Field>
        <Field id="city" label={t('city')} error={msg(errors.city?.message)}>
          <input id="city" className="field" autoComplete="address-level2" {...ariaFor('city')} {...register('city')} />
        </Field>
        <Field id="units" label={t('units')} error={msg(errors.units?.message)}>
          <input id="units" type="number" inputMode="numeric" min={1} className="field" {...ariaFor('units')} {...register('units', { valueAsNumber: true })} />
        </Field>
        <Field id="currentlyRented" label={t('currentlyRented')} error={msg(errors.currentlyRented?.message)}>
          <select id="currentlyRented" className="field" defaultValue="" {...ariaFor('currentlyRented')} {...register('currentlyRented')}>
            <option value="" disabled>{t('choose')}</option>
            {RENTED_STATUSES.map((r) => (
              <option key={r} value={r}>{t(`rented.${r}`)}</option>
            ))}
          </select>
        </Field>
      </div>

      <Field id="monthlyRent" label={t('monthlyRent')} optional={t('optional')} hint={t('monthlyRentHint')} error={msg(errors.monthlyRent?.message)}>
        <input
          id="monthlyRent"
          type="number"
          inputMode="numeric"
          min={0}
          className="field sm:max-w-xs"
          {...ariaFor('monthlyRent', true)}
          {...register('monthlyRent', { setValueAs: (v) => (v === '' || v == null || Number.isNaN(Number(v)) ? undefined : Number(v)) })}
        />
      </Field>

      <Field id="message" label={t('message')} optional={t('optional')} error={msg(errors.message?.message)}>
        <textarea
          id="message"
          rows={4}
          className="field"
          placeholder={t('messagePlaceholder')}
          {...ariaFor('message')}
          {...register('message', { setValueAs: (v) => (v === '' ? undefined : v) })}
        />
      </Field>

      <div>
        <div className="flex items-start gap-3">
          <input id="consent" type="checkbox" className="mt-1 h-5 w-5 shrink-0 accent-[#10233D]" {...ariaFor('consent')} {...register('consent')} />
          <label htmlFor="consent" className="text-[0.97rem]">
            {t.rich('consent', {
              privacy: (chunks) => (
                <Link href="/privacy" target="_blank" className="font-semibold underline underline-offset-2">
                  {chunks}
                </Link>
              ),
            })}
          </label>
        </div>
        {errors.consent && <p id="consent-error" className="field-error">{msg(errors.consent.message)}</p>}
      </div>

      {status === 'error' && errorCode && (
        <div ref={alertRef} tabIndex={-1} role="alert" className="rounded-md border border-brick/40 bg-[#FDECEA] px-4 py-3 text-sm font-semibold text-brick outline-none">
          {t(`errors.${['rate_limited', 'duplicate', 'network'].includes(errorCode) ? errorCode : 'generic'}`)}
        </div>
      )}

      <div>
        <button type="submit" disabled={busy} className="btn btn-primary w-full sm:w-auto disabled:cursor-wait disabled:opacity-70">
          {busy && (
            <svg className="h-5 w-5 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.3" strokeWidth="3" />
              <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
            </svg>
          )}
          {busy ? t('submitting') : t('submit')}
        </button>
        <p aria-live="polite" className="mt-3 text-sm text-ink-soft">{busy && slow ? t('waking') : ''}</p>
        <p className="mt-2 text-sm font-medium text-beacon-deep">{t('testNotice')}</p>
      </div>
    </form>
  );
}
