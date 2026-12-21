import { describe, expect, it } from 'vitest';
import { lireClientEnv } from './env.client';

const sansVariable = {
  NEXT_PUBLIC_APP_NAME: undefined,
  NEXT_PUBLIC_BASE_PATH: undefined,
  NEXT_PUBLIC_SITE_URL: undefined,
  NEXT_ASSET_PREFIX: undefined,
  NEXT_PUBLIC_MATOMO_URL: undefined,
  NEXT_PUBLIC_MATOMO_SITE_ID: undefined,
  NEXT_PUBLIC_SENTRY_DSN: undefined,
  NEXT_PUBLIC_SENTRY_ENVIRONMENT: undefined
};

const avecLeNom = { ...sansVariable, NEXT_PUBLIC_APP_NAME: 'Cartographie' };

describe('lireClientEnv', () => {
  it('gives an empty base path and asset prefix when they are missing', () => {
    expect(lireClientEnv(avecLeNom)).toStrictEqual({
      NEXT_PUBLIC_APP_NAME: 'Cartographie',
      NEXT_PUBLIC_BASE_PATH: '',
      NEXT_ASSET_PREFIX: ''
    });
  });

  it('keeps every variable given', () => {
    const variables = {
      NEXT_PUBLIC_APP_NAME: 'Cartographie',
      NEXT_PUBLIC_BASE_PATH: '/carto',
      NEXT_PUBLIC_SITE_URL: 'https://cartographie.example',
      NEXT_ASSET_PREFIX: 'https://assets.example',
      NEXT_PUBLIC_MATOMO_URL: 'https://matomo.example',
      NEXT_PUBLIC_MATOMO_SITE_ID: '12',
      NEXT_PUBLIC_SENTRY_DSN: 'https://cle@sentry.example/1',
      NEXT_PUBLIC_SENTRY_ENVIRONMENT: 'production'
    };

    expect(lireClientEnv(variables)).toStrictEqual(variables);
  });

  it('accepts an empty Sentry DSN', () => {
    expect(lireClientEnv({ ...avecLeNom, NEXT_PUBLIC_SENTRY_DSN: '' }).NEXT_PUBLIC_SENTRY_DSN).toBe('');
  });

  it('refuses a missing or empty application name', () => {
    expect(() => lireClientEnv(sansVariable)).toThrow('NEXT_PUBLIC_APP_NAME must not be empty');
    expect(() => lireClientEnv({ ...sansVariable, NEXT_PUBLIC_APP_NAME: '' })).toThrow(
      'NEXT_PUBLIC_APP_NAME must not be empty'
    );
  });

  it('refuses an address that is not a URL', () => {
    expect(() => lireClientEnv({ ...avecLeNom, NEXT_PUBLIC_MATOMO_URL: 'matomo' })).toThrow(
      'NEXT_PUBLIC_MATOMO_URL must be a URL'
    );
    expect(() => lireClientEnv({ ...avecLeNom, NEXT_PUBLIC_SITE_URL: 'site' })).toThrow('NEXT_PUBLIC_SITE_URL must be a URL');
    expect(() => lireClientEnv({ ...avecLeNom, NEXT_PUBLIC_SENTRY_DSN: 'dsn' })).toThrow(
      'NEXT_PUBLIC_SENTRY_DSN must be a URL or empty'
    );
  });

  it('removes the spaces around the addresses', () => {
    expect(
      lireClientEnv({
        ...avecLeNom,
        NEXT_PUBLIC_SITE_URL: ' https://cartographie.example ',
        NEXT_PUBLIC_MATOMO_URL: 'https://matomo.example ',
        NEXT_PUBLIC_SENTRY_DSN: ' https://cle@sentry.example/1'
      })
    ).toMatchObject({
      NEXT_PUBLIC_SITE_URL: 'https://cartographie.example',
      NEXT_PUBLIC_MATOMO_URL: 'https://matomo.example',
      NEXT_PUBLIC_SENTRY_DSN: 'https://cle@sentry.example/1'
    });
  });
});
