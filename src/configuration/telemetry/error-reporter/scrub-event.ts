import type { Breadcrumb, ErrorEvent } from '@sentry/nextjs';
import { masquerLaSaisie } from './masquer-la-saisie';

const EMAIL_PATTERN = /[\w.+-]+@[\w-]+\.[\w.-]+/g;
const REDACTED_EMAIL = '[redacted-email]';

export const ENTETES_ADMIS: readonly string[] = ['user-agent', 'referer', 'content-type', 'x-request-id'];

const redactEmails = (value: string): string => value.replace(EMAIL_PATTERN, REDACTED_EMAIL);

const entetesAdmis = (entetes: Record<string, string>): Record<string, string> =>
  Object.fromEntries(Object.entries(entetes).filter(([nom]) => ENTETES_ADMIS.includes(nom.toLowerCase())));

const sansAdresseIp = ({ ip_address: _adresseIp, ...user }: NonNullable<ErrorEvent['user']>): NonNullable<ErrorEvent['user']> =>
  user;

const sansLaSaisie = (etape: Breadcrumb): Breadcrumb =>
  typeof etape.data?.['url'] === 'string'
    ? { ...etape, data: { ...etape.data, url: masquerLaSaisie(etape.data['url']) } }
    : etape;

export const scrubEvent = (event: ErrorEvent): ErrorEvent => ({
  ...event,
  ...(event.user ? { user: sansAdresseIp(event.user) } : {}),
  ...(event.request?.headers ? { request: { ...event.request, headers: entetesAdmis(event.request.headers) } } : {}),
  ...(event.message ? { message: redactEmails(event.message) } : {}),
  ...(event.breadcrumbs ? { breadcrumbs: event.breadcrumbs.map(sansLaSaisie) } : {}),
  ...(event.exception?.values
    ? {
        exception: {
          ...event.exception,
          values: event.exception.values.map((value) => (value.value ? { ...value, value: redactEmails(value.value) } : value))
        }
      }
    : {})
});
