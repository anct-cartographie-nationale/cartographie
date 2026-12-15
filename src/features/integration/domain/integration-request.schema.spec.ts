import { describe, expect, it } from 'vitest';
import {
  emailSchema,
  type IntegrationRequest,
  integrationRequestSchema,
  integrationRequestSubject,
  SORTIE_LABELS,
  type Sortie
} from './integration-request.schema';

const territoire: IntegrationRequest['territoire'] = { type: 'departement', code: '29', nom: 'Finistère' };

describe('integrationRequestSubject', () => {
  it('should describe a copied link', () => {
    expect(integrationRequestSubject({ sortie: 'lien', territoire })).toBe(
      '[Cartographie] Nouvelle intégration de la cartographie via un copier / coller - Finistère'
    );
  });

  it.each<Sortie>(['iframe', 'web-component'])('should describe a copied %s code', (sortie) => {
    expect(integrationRequestSubject({ sortie, territoire })).toBe(
      '[Cartographie] Nouvelle intégration de la cartographie via une intégration - Finistère'
    );
  });

  it('should describe a downloaded QR code', () => {
    expect(integrationRequestSubject({ sortie: 'qr-code', territoire })).toBe(
      '[Cartographie] Nouvelle intégration de la cartographie via le QR Code - Finistère'
    );
  });
});

const demande = {
  email: 'marie@example.fr',
  territoire,
  vue: 'filtree',
  lien: 'https://carto.test/bretagne/finistere'
};

describe('integrationRequestSchema', () => {
  it('should refuse an unknown output', () => {
    expect(integrationRequestSchema.safeParse({ ...demande, sortie: 'pdf' }).success).toBe(false);
  });

  it('should accept a link without code', () => {
    expect(integrationRequestSchema.safeParse({ ...demande, sortie: 'lien' }).success).toBe(true);
  });

  it('should accept a QR code without code', () => {
    expect(integrationRequestSchema.safeParse({ ...demande, sortie: 'qr-code' }).success).toBe(true);
  });

  it('should drop the code of a link', () => {
    expect(integrationRequestSchema.parse({ ...demande, sortie: 'lien', code: '<iframe></iframe>' })).toStrictEqual({
      ...demande,
      sortie: 'lien'
    });
  });

  it('should accept an iframe with its code', () => {
    expect(integrationRequestSchema.safeParse({ ...demande, sortie: 'iframe', code: '<iframe></iframe>' }).success).toBe(true);
  });

  it('should refuse an iframe without its code', () => {
    expect(integrationRequestSchema.safeParse({ ...demande, sortie: 'iframe' }).success).toBe(false);
  });

  it('should accept a web component with its code and its customisation', () => {
    expect(
      integrationRequestSchema.safeParse({
        ...demande,
        sortie: 'web-component',
        code: '<cartographie-inclusion-numerique></cartographie-inclusion-numerique>',
        personnalisation: { titre: 'Lieux du Finistère', logoUrl: '' }
      }).success
    ).toBe(true);
  });

  it('should refuse a web component without its customisation', () => {
    expect(
      integrationRequestSchema.safeParse({
        ...demande,
        sortie: 'web-component',
        code: '<cartographie-inclusion-numerique></cartographie-inclusion-numerique>'
      }).success
    ).toBe(false);
  });

  it('should refuse a web component without its code', () => {
    expect(
      integrationRequestSchema.safeParse({
        ...demande,
        sortie: 'web-component',
        personnalisation: { titre: 'Lieux du Finistère', logoUrl: '' }
      }).success
    ).toBe(false);
  });

  it('should accept an EPCI with its number of communes', () => {
    expect(
      integrationRequestSchema.safeParse({
        ...demande,
        sortie: 'lien',
        territoire: { type: 'epci', code: '242900314', nom: 'Brest Métropole', nombreCommunes: 8 }
      }).success
    ).toBe(true);
  });

  it('should refuse an EPCI without its number of communes', () => {
    expect(
      integrationRequestSchema.safeParse({
        ...demande,
        sortie: 'lien',
        territoire: { type: 'epci', code: '242900314', nom: 'Brest Métropole' }
      }).success
    ).toBe(false);
  });

  it('should refuse a territory without name', () => {
    expect(
      integrationRequestSchema.safeParse({
        ...demande,
        sortie: 'lien',
        territoire: { type: 'commune', code: '29019', nom: '' }
      }).success
    ).toBe(false);
  });

  it('should refuse a territory without code', () => {
    expect(
      integrationRequestSchema.safeParse({
        ...demande,
        sortie: 'lien',
        territoire: { type: 'region', code: '', nom: 'Bretagne' }
      }).success
    ).toBe(false);
  });

  it('should accept a region', () => {
    expect(
      integrationRequestSchema.safeParse({
        ...demande,
        sortie: 'lien',
        territoire: { type: 'region', code: '53', nom: 'Bretagne' }
      }).success
    ).toBe(true);
  });

  it('should accept a commune', () => {
    expect(
      integrationRequestSchema.safeParse({
        ...demande,
        sortie: 'lien',
        territoire: { type: 'commune', code: '29019', nom: 'Brest' }
      }).success
    ).toBe(true);
  });

  it('should accept a centered view', () => {
    expect(integrationRequestSchema.safeParse({ ...demande, sortie: 'lien', vue: 'centree' }).success).toBe(true);
  });

  it('should refuse a link that is not an url', () => {
    expect(integrationRequestSchema.safeParse({ ...demande, sortie: 'lien', lien: 'finistere' }).success).toBe(false);
  });

  it('should refuse an EPCI without any commune', () => {
    expect(
      integrationRequestSchema.safeParse({
        ...demande,
        sortie: 'lien',
        territoire: { type: 'epci', code: '242900314', nom: 'Brest Métropole', nombreCommunes: 0 }
      }).success
    ).toBe(false);
  });

  it('should refuse a fractional number of communes', () => {
    expect(
      integrationRequestSchema.safeParse({
        ...demande,
        sortie: 'lien',
        territoire: { type: 'epci', code: '242900314', nom: 'Brest Métropole', nombreCommunes: 1.5 }
      }).success
    ).toBe(false);
  });

  it('should keep the main color of a web component', () => {
    expect(
      integrationRequestSchema.parse({
        ...demande,
        sortie: 'web-component',
        code: '<cartographie-inclusion-numerique></cartographie-inclusion-numerique>',
        personnalisation: { titre: 'Lieux du Finistère', logoUrl: '', couleurPrincipale: '#e1000f' }
      })
    ).toMatchObject({ personnalisation: { couleurPrincipale: '#e1000f' } });
  });
});

describe('emailSchema', () => {
  it('should explain an invalid address', () => {
    expect(emailSchema.safeParse('marie').error?.issues[0]?.message).toBe('Adresse e-mail invalide');
  });
});

describe('SORTIE_LABELS', () => {
  it('should name every output', () => {
    expect(SORTIE_LABELS).toStrictEqual({
      lien: 'Lien',
      'qr-code': 'QR code',
      iframe: 'iframe',
      'web-component': 'Web component'
    });
  });
});
