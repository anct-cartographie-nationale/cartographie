import { describe, expect, it } from 'vitest';
import { CodeDeTerritoire } from '../../../domain/code-de-territoire';
import type { IntegrationRequest } from '../../../domain/integration-request';
import { prevenirLEquipeValidation } from './prevenir-l-equipe.validation';

const territoire: IntegrationRequest['territoire'] = { type: 'departement', code: CodeDeTerritoire('29'), nom: 'Finistère' };

const demande = {
  email: 'marie@example.fr',
  territoire,
  vue: 'filtree',
  lien: 'https://carto.test/bretagne/finistere'
};

describe('prevenirLEquipeValidation', () => {
  it('should refuse an unknown output', () => {
    expect(prevenirLEquipeValidation.safeParse({ ...demande, sortie: 'pdf' }).success).toBe(false);
  });

  it('should accept a link without code', () => {
    expect(prevenirLEquipeValidation.safeParse({ ...demande, sortie: 'lien' }).success).toBe(true);
  });

  it('should accept a QR code without code', () => {
    expect(prevenirLEquipeValidation.safeParse({ ...demande, sortie: 'qr-code' }).success).toBe(true);
  });

  it('should drop the code of a link', () => {
    expect(prevenirLEquipeValidation.parse({ ...demande, sortie: 'lien', code: '<iframe></iframe>' })).toStrictEqual({
      ...demande,
      sortie: 'lien'
    });
  });

  it('should accept an iframe with its code', () => {
    expect(prevenirLEquipeValidation.safeParse({ ...demande, sortie: 'iframe', code: '<iframe></iframe>' }).success).toBe(true);
  });

  it('should refuse an iframe without its code', () => {
    expect(prevenirLEquipeValidation.safeParse({ ...demande, sortie: 'iframe' }).success).toBe(false);
  });

  it('should accept a web component with its code and its customisation', () => {
    expect(
      prevenirLEquipeValidation.safeParse({
        ...demande,
        sortie: 'web-component',
        code: '<cartographie-inclusion-numerique></cartographie-inclusion-numerique>',
        personnalisation: { titre: 'Lieux du Finistère', logoUrl: '' }
      }).success
    ).toBe(true);
  });

  it('should refuse a web component without its customisation', () => {
    expect(
      prevenirLEquipeValidation.safeParse({
        ...demande,
        sortie: 'web-component',
        code: '<cartographie-inclusion-numerique></cartographie-inclusion-numerique>'
      }).success
    ).toBe(false);
  });

  it('should refuse a web component without its code', () => {
    expect(
      prevenirLEquipeValidation.safeParse({
        ...demande,
        sortie: 'web-component',
        personnalisation: { titre: 'Lieux du Finistère', logoUrl: '' }
      }).success
    ).toBe(false);
  });

  it('should accept an EPCI with its number of communes', () => {
    expect(
      prevenirLEquipeValidation.safeParse({
        ...demande,
        sortie: 'lien',
        territoire: { type: 'epci', code: '242900314', nom: 'Brest Métropole', nombreCommunes: 8 }
      }).success
    ).toBe(true);
  });

  it('should refuse an EPCI without its number of communes', () => {
    expect(
      prevenirLEquipeValidation.safeParse({
        ...demande,
        sortie: 'lien',
        territoire: { type: 'epci', code: '242900314', nom: 'Brest Métropole' }
      }).success
    ).toBe(false);
  });

  it('should refuse a territory without name', () => {
    expect(
      prevenirLEquipeValidation.safeParse({
        ...demande,
        sortie: 'lien',
        territoire: { type: 'commune', code: '29019', nom: '' }
      }).success
    ).toBe(false);
  });

  it('should refuse a territory without code', () => {
    expect(
      prevenirLEquipeValidation.safeParse({
        ...demande,
        sortie: 'lien',
        territoire: { type: 'region', code: '', nom: 'Bretagne' }
      }).success
    ).toBe(false);
  });

  it('should accept a region', () => {
    expect(
      prevenirLEquipeValidation.safeParse({
        ...demande,
        sortie: 'lien',
        territoire: { type: 'region', code: '53', nom: 'Bretagne' }
      }).success
    ).toBe(true);
  });

  it('should accept a commune', () => {
    expect(
      prevenirLEquipeValidation.safeParse({
        ...demande,
        sortie: 'lien',
        territoire: { type: 'commune', code: '29019', nom: 'Brest' }
      }).success
    ).toBe(true);
  });

  it('should accept a centered view', () => {
    expect(prevenirLEquipeValidation.safeParse({ ...demande, sortie: 'lien', vue: 'centree' }).success).toBe(true);
  });

  it('should refuse a link that is not an url', () => {
    expect(prevenirLEquipeValidation.safeParse({ ...demande, sortie: 'lien', lien: 'finistere' }).success).toBe(false);
  });

  it('should refuse an EPCI without any commune', () => {
    expect(
      prevenirLEquipeValidation.safeParse({
        ...demande,
        sortie: 'lien',
        territoire: { type: 'epci', code: '242900314', nom: 'Brest Métropole', nombreCommunes: 0 }
      }).success
    ).toBe(false);
  });

  it('should refuse a fractional number of communes', () => {
    expect(
      prevenirLEquipeValidation.safeParse({
        ...demande,
        sortie: 'lien',
        territoire: { type: 'epci', code: '242900314', nom: 'Brest Métropole', nombreCommunes: 1.5 }
      }).success
    ).toBe(false);
  });

  it('should keep the main color of a web component', () => {
    expect(
      prevenirLEquipeValidation.parse({
        ...demande,
        sortie: 'web-component',
        code: '<cartographie-inclusion-numerique></cartographie-inclusion-numerique>',
        personnalisation: { titre: 'Lieux du Finistère', logoUrl: '', couleurPrincipale: '#e1000f' }
      })
    ).toMatchObject({ personnalisation: { couleurPrincipale: '#e1000f' } });
  });

  it('should accept texts at their maximum length', () => {
    expect(
      prevenirLEquipeValidation.safeParse({
        ...demande,
        sortie: 'iframe',
        territoire: { ...territoire, nom: 'a'.repeat(500) },
        lien: 'https://carto.test/'.padEnd(5000, 'a'),
        code: 'a'.repeat(20_000)
      }).success
    ).toBe(true);
  });

  it.each<[string, object]>([
    ['territory name', { sortie: 'lien', territoire: { ...territoire, nom: 'a'.repeat(501) } }],
    ['EPCI name', { sortie: 'lien', territoire: { type: 'epci', code: '242900314', nom: 'a'.repeat(501), nombreCommunes: 8 } }],
    ['territory code', { sortie: 'lien', territoire: { ...territoire, code: '2'.repeat(51) } }],
    ['link', { sortie: 'lien', lien: 'https://carto.test/'.padEnd(5001, 'a') }],
    ['iframe link', { sortie: 'iframe', code: '<iframe></iframe>', lien: 'https://carto.test/'.padEnd(5001, 'a') }],
    ['iframe code', { sortie: 'iframe', code: 'a'.repeat(20_001) }],
    [
      'web component link',
      {
        sortie: 'web-component',
        code: '',
        personnalisation: { titre: '', logoUrl: '' },
        lien: 'https://carto.test/'.padEnd(5001, 'a')
      }
    ],
    ['web component code', { sortie: 'web-component', code: 'a'.repeat(20_001), personnalisation: { titre: '', logoUrl: '' } }],
    ['title', { sortie: 'web-component', code: '', personnalisation: { titre: 'a'.repeat(501), logoUrl: '' } }]
  ])('should refuse a too long %s', (_, saisie) => {
    expect(prevenirLEquipeValidation.safeParse({ ...demande, ...saisie }).error?.issues).toHaveLength(1);
  });
});
