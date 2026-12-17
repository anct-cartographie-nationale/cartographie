import { describe, expect, it } from 'vitest';
import { personnalisationValidation } from './personnalisation.validation';

const personnalisation = { titre: 'Lieux du Finistère', logoUrl: '' };

const issuesOf = (input: unknown) => personnalisationValidation.safeParse(input).error?.issues;

describe('personnalisationValidation', () => {
  it('should accept a customisation without logo nor color', () => {
    expect(issuesOf(personnalisation)).toBeUndefined();
  });

  it('should accept texts at their maximum length', () => {
    expect(
      issuesOf({ titre: 'a'.repeat(500), logoUrl: 'https://logo.test/'.padEnd(2000, 'a'), couleurPrincipale: '#e1000f' })
    ).toBeUndefined();
  });

  it('should refuse a too long title', () => {
    expect(issuesOf({ ...personnalisation, titre: 'a'.repeat(501) })).toMatchObject([
      { path: ['titre'], message: 'Le titre ne doit pas dépasser 500 caractères' }
    ]);
  });

  it('should refuse a too long logo address', () => {
    expect(issuesOf({ ...personnalisation, logoUrl: 'https://logo.test/'.padEnd(2001, 'a') })).toMatchObject([
      { path: ['logoUrl'], message: 'L’adresse du logo ne doit pas dépasser 2 000 caractères' }
    ]);
  });

  it('should refuse a color longer than its hexadecimal code', () => {
    expect(issuesOf({ ...personnalisation, couleurPrincipale: '#e1000f0' })).toMatchObject([{ path: ['couleurPrincipale'] }]);
  });
});
