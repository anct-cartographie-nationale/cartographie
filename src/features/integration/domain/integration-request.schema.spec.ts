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

const demande: IntegrationRequest = {
  email: 'marie.dupont@example.fr',
  territoire: { type: 'epci', code: '200046977', nom: 'Métropole de Lyon', nombreCommunes: 59 },
  vue: 'centree',
  sortie: 'web-component',
  personnalisation: { titre: 'Lieux de Lyon', logoUrl: 'https://lyon.fr/logo.png', couleurPrincipale: '#ffde00' },
  lien: 'https://cartographie.societenumerique.gouv.fr/auvergne-rhone-alpes',
  code: '<cartographie-inclusion-numerique></cartographie-inclusion-numerique>'
};

describe('integrationRequestSchema', () => {
  it('should keep every field of a complete request', () => {
    expect(integrationRequestSchema.parse(demande)).toStrictEqual(demande);
  });

  it.each<Sortie>(['lien', 'qr-code', 'iframe', 'web-component'])('should accept the %s output', (sortie) => {
    expect(integrationRequestSchema.safeParse({ ...demande, sortie }).success).toBe(true);
  });

  it.each<IntegrationRequest['territoire']['type']>(['region', 'departement', 'epci', 'commune'])(
    'should accept a %s territory',
    (type) => {
      expect(integrationRequestSchema.safeParse({ ...demande, territoire: { ...territoire, type } }).success).toBe(true);
    }
  );

  it.each<IntegrationRequest['vue']>(['filtree', 'centree'])('should accept the %s view', (vue) => {
    expect(integrationRequestSchema.safeParse({ ...demande, vue }).success).toBe(true);
  });

  it('should reject an unknown output', () => {
    expect(integrationRequestSchema.safeParse({ ...demande, sortie: 'pdf' }).success).toBe(false);
  });

  it('should reject a territory without code', () => {
    expect(integrationRequestSchema.safeParse({ ...demande, territoire: { ...territoire, code: '' } }).success).toBe(false);
  });

  it('should reject a territory without name', () => {
    expect(integrationRequestSchema.safeParse({ ...demande, territoire: { ...territoire, nom: '' } }).success).toBe(false);
  });
});

describe('emailSchema', () => {
  it('should explain why an address is invalid', () => {
    expect(emailSchema.safeParse('marie.dupont').error?.issues[0]?.message).toBe('Adresse e-mail invalide');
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
