import type { ErrorEvent } from '@sentry/nextjs';
import { describe, expect, it } from 'vitest';
import { scrubEvent } from './scrub-event';

describe('scrubEvent', () => {
  it('redacts an email in the event message', () => {
    const event = { type: undefined, message: 'Failed to send to john.doe@example.com' } satisfies ErrorEvent;

    expect(scrubEvent(event).message).toBe('Failed to send to [redacted-email]');
  });

  it('redacts emails in exception values', () => {
    const event = {
      type: undefined,
      exception: { values: [{ value: 'contact jane@foo.fr now' }] }
    } satisfies ErrorEvent;

    expect(scrubEvent(event).exception?.values?.[0]?.value).toBe('contact [redacted-email] now');
  });

  it('redacts every email when several are present', () => {
    const event = { type: undefined, message: 'a@b.com and c@d.org' } satisfies ErrorEvent;

    expect(scrubEvent(event).message).toBe('[redacted-email] and [redacted-email]');
  });

  it('leaves an event without email unchanged', () => {
    const event = { type: undefined, message: 'Network timeout' } satisfies ErrorEvent;

    expect(scrubEvent(event).message).toBe('Network timeout');
  });

  it('garde les seuls en-têtes admis, sans adresse IP', () => {
    const event = {
      type: undefined,
      request: {
        url: 'https://cartographie.societenumerique.gouv.fr/lieux',
        headers: {
          'User-Agent': 'Firefox',
          referer: 'https://www.service-public.fr/',
          'content-type': 'text/html',
          'X-Request-Id': 'a77d0c90',
          'X-Envoy-External-Address': '203.0.113.7',
          'x-forwarded-for': '203.0.113.7',
          cookie: 'session=1'
        }
      }
    } satisfies ErrorEvent;

    expect(scrubEvent(event).request).toEqual({
      url: 'https://cartographie.societenumerique.gouv.fr/lieux',
      headers: {
        'User-Agent': 'Firefox',
        referer: 'https://www.service-public.fr/',
        'content-type': 'text/html',
        'X-Request-Id': 'a77d0c90'
      }
    });
  });

  it('retire l’adresse IP de la personne', () => {
    const event = { type: undefined, user: { id: '1', ip_address: '203.0.113.7' } } satisfies ErrorEvent;

    expect(scrubEvent(event).user).toEqual({ id: '1' });
  });

  it('retire le texte cherché des requêtes qui précèdent l’erreur', () => {
    const event = {
      breadcrumbs: [
        { category: 'fetch', data: { url: '/api/lieux/search?q=Jeanne', status_code: 500 } },
        { category: 'navigation', data: { to: '/bretagne' } },
        { category: 'ui.click' }
      ]
    } as unknown as ErrorEvent;

    expect(scrubEvent(event).breadcrumbs).toEqual([
      { category: 'fetch', data: { url: '/api/lieux/search?q=[saisie]', status_code: 500 } },
      { category: 'navigation', data: { to: '/bretagne' } },
      { category: 'ui.click' }
    ]);
  });

  it('preserves other event fields', () => {
    const event = { type: undefined, message: 'x@y.com', level: 'error', tags: { route: 'contact' } } satisfies ErrorEvent;

    const scrubbed = scrubEvent(event);

    expect(scrubbed.level).toBe('error');
    expect(scrubbed.tags).toEqual({ route: 'contact' });
  });
});
