import { describe, expect, it } from 'vitest';
import { contentSecurityPolicy } from './content-security-policy';

const FICHIERS = 'https://fichiers.example.fr';

const policy = contentSecurityPolicy({
  assetPrefix: FICHIERS,
  matomoUrl: 'https://matomo.example.fr/',
  sentryDsn: 'https://cle@sentry.example.fr/45',
  sentryEnvironment: 'production'
}).split('; ');

describe('content security policy', () => {
  it('should allow the scripts of the site, of its static files and of Matomo', () => {
    expect(policy).toContain(`script-src 'self' 'unsafe-inline' ${FICHIERS} https://matomo.example.fr`);
  });

  it('should allow the calls to the addresses, the tiles, Matomo and Sentry', () => {
    expect(policy).toContain(
      `connect-src 'self' https://data.geopf.fr https://openmaptiles.data.gouv.fr https://openmaptiles.geo.data.gouv.fr ${FICHIERS} https://matomo.example.fr https://sentry.example.fr`
    );
  });

  it('should allow the styles and the fonts of the static files', () => {
    expect(policy).toEqual(
      expect.arrayContaining([`style-src 'self' 'unsafe-inline' ${FICHIERS}`, `font-src 'self' ${FICHIERS}`])
    );
  });

  it('should allow the images drawn by the map and those of Matomo', () => {
    expect(policy).toContain(`img-src 'self' data: blob: ${FICHIERS} https://matomo.example.fr`);
  });

  it('should allow the worker of the map, which loads its code from the static files', () => {
    expect(policy).toContain(`worker-src 'self' blob: ${FICHIERS}`);
  });

  it('should refuse what the site never uses', () => {
    expect(policy).toEqual(
      expect.arrayContaining([
        "default-src 'self'",
        "script-src-attr 'none'",
        "frame-src 'none'",
        "object-src 'none'",
        "base-uri 'self'",
        "form-action 'self'"
      ])
    );
  });

  it('should refuse to be shown in an iframe by other sites', () => {
    expect(policy).toContain("frame-ancestors 'self'");
  });

  it('should leave other sites show the map in an iframe when the page is made to be integrated', () => {
    expect(contentSecurityPolicy({ integrable: true })).not.toContain('frame-ancestors');
  });

  it('should send the reports to the Sentry project', () => {
    expect(policy).toContain(
      'report-uri https://sentry.example.fr/api/45/security/?sentry_key=cle&sentry_environment=production'
    );
  });

  it('should send the reports without an environment when there is none', () => {
    expect(contentSecurityPolicy({ sentryDsn: 'https://cle@sentry.example.fr/45' })).toMatch(/sentry_key=cle$/);
  });

  it('should keep the path of a Sentry served under a prefix', () => {
    expect(contentSecurityPolicy({ sentryDsn: 'https://cle@example.fr/sentry/45' })).toContain(
      'report-uri https://example.fr/sentry/api/45/security/?sentry_key=cle'
    );
  });

  it('should add no origin for static files served by the site under a path', () => {
    expect(contentSecurityPolicy({ assetPrefix: '/fichiers' })).toBe(contentSecurityPolicy({}));
  });

  it('should name no service and send no report when none is configured', () => {
    expect(contentSecurityPolicy({ assetPrefix: '', matomoUrl: undefined, sentryDsn: '' }).split('; ')).toStrictEqual([
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline'",
      "script-src-attr 'none'",
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: blob:",
      "font-src 'self'",
      "connect-src 'self' https://data.geopf.fr https://openmaptiles.data.gouv.fr https://openmaptiles.geo.data.gouv.fr",
      "worker-src 'self' blob:",
      "frame-src 'none'",
      "object-src 'none'",
      "base-uri 'self'",
      "form-action 'self'",
      "frame-ancestors 'self'"
    ]);
  });
});
