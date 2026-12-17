import { describe, expect, it } from 'vitest';
import {
  defaultTitre,
  erreursDePersonnalisation,
  integrationUsage,
  personnalisation,
  qrCodeFileName,
  webComponentColors
} from './integration-output.presenter';

const lien = 'https://carto.test/auvergne-rhone-alpes/rhone';

const codes = {
  lien,
  iframeHtml: '<iframe></iframe>',
  webComponentHtml: '<cartographie-inclusion-numerique></cartographie-inclusion-numerique>',
  personnalisation: { titre: 'Lieux de Lyon', logoUrl: '' }
};

describe('qrCodeFileName', () => {
  it('should name the QR code after the page of the territory', () => {
    expect(qrCodeFileName({ path: '/auvergne-rhone-alpes/rhone' })).toBe('qr-code-auvergne-rhone-alpes-rhone.png');
  });

  it('should name the QR code of the home page without separator', () => {
    expect(qrCodeFileName({ path: '/' })).toBe('qr-code-.png');
  });
});

describe('defaultTitre', () => {
  it('should name the map after the territory', () => {
    expect(defaultTitre({ nom: 'Lyon' })).toBe("Lieux d'inclusion numérique - Lyon");
  });
});

describe('erreursDePersonnalisation', () => {
  it('should report no error for a customisation within its limits', () => {
    expect(erreursDePersonnalisation({ titre: 'Lieux de Lyon', logoUrl: 'https://lyon.fr/logo.png' })).toStrictEqual({
      titre: undefined,
      logoUrl: undefined
    });
  });

  it('should report a too long title and a too long logo address on their own field', () => {
    expect(erreursDePersonnalisation({ titre: 'a'.repeat(501), logoUrl: 'a'.repeat(2001) })).toStrictEqual({
      titre: 'Le titre ne doit pas dépasser 500 caractères',
      logoUrl: 'L’adresse du logo ne doit pas dépasser 2 000 caractères'
    });
  });
});

describe('personnalisation', () => {
  it('should keep the chosen title and logo', () => {
    expect(
      personnalisation({
        territoire: { nom: 'Lyon' },
        appName: 'Lieux de Lyon',
        logoUrl: 'https://lyon.fr/logo.png',
        hasCustomColor: false,
        colorPrimary: '#000000'
      })
    ).toStrictEqual({ titre: 'Lieux de Lyon', logoUrl: 'https://lyon.fr/logo.png' });
  });

  it('should fall back to the default title when the title is empty', () => {
    expect(
      personnalisation({
        territoire: { nom: 'Lyon' },
        appName: '',
        logoUrl: '',
        hasCustomColor: false,
        colorPrimary: '#000000'
      })
    ).toStrictEqual({ titre: "Lieux d'inclusion numérique - Lyon", logoUrl: '' });
  });

  it('should keep the main color when a custom color is chosen', () => {
    expect(
      personnalisation({
        territoire: { nom: 'Lyon' },
        appName: 'Lieux de Lyon',
        logoUrl: '',
        hasCustomColor: true,
        colorPrimary: '#ffde00'
      })
    ).toStrictEqual({ titre: 'Lieux de Lyon', logoUrl: '', couleurPrincipale: '#ffde00' });
  });
});

describe('webComponentColors', () => {
  it('should set no color without a main color', () => {
    expect(webComponentColors({ titre: 'Lieux de Lyon', logoUrl: '' })).toStrictEqual({});
  });

  it('should write a readable text on the main color', () => {
    expect(webComponentColors({ titre: 'Lieux de Lyon', logoUrl: '', couleurPrincipale: '#ffde00' })).toStrictEqual({
      colorPrimary: '#ffde00',
      colorPrimaryContent: '#1e1e1e'
    });
  });
});

describe('integrationUsage', () => {
  it('should send only the link for a copied link', () => {
    expect(integrationUsage('lien', codes)).toStrictEqual({ sortie: 'lien', lien });
  });

  it('should send only the link for a downloaded QR code', () => {
    expect(integrationUsage('qr-code', codes)).toStrictEqual({ sortie: 'qr-code', lien });
  });

  it('should send the iframe code for a copied iframe', () => {
    expect(integrationUsage('iframe', codes)).toStrictEqual({ sortie: 'iframe', lien, code: '<iframe></iframe>' });
  });

  it('should send the code and the customisation for a copied web component', () => {
    expect(integrationUsage('web-component', codes)).toStrictEqual({
      sortie: 'web-component',
      lien,
      code: '<cartographie-inclusion-numerique></cartographie-inclusion-numerique>',
      personnalisation: { titre: 'Lieux de Lyon', logoUrl: '' }
    });
  });
});
