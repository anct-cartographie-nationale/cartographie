import { describe, expect, it } from 'vitest';
import { CodeDeTerritoire } from '../../../domain/code-de-territoire';
import { SORTIE_LABELS, territoireLabel, VUE_LABELS } from './integration-request-labels';

describe('territoireLabel', () => {
  it('should describe a region by its code', () => {
    expect(territoireLabel({ type: 'region', code: CodeDeTerritoire('53'), nom: 'Bretagne' })).toBe('Région Bretagne (53)');
  });

  it('should describe a departement by its code', () => {
    expect(territoireLabel({ type: 'departement', code: CodeDeTerritoire('29'), nom: 'Finistère' })).toBe(
      'Département Finistère (29)'
    );
  });

  it('should describe a commune by its code', () => {
    expect(territoireLabel({ type: 'commune', code: CodeDeTerritoire('29019'), nom: 'Brest' })).toBe('Commune Brest (29019)');
  });

  it('should describe an EPCI by its number of communes', () => {
    expect(
      territoireLabel({
        type: 'epci',
        code: CodeDeTerritoire('EPCI____0000002150236789'),
        nom: 'Brest Métropole',
        nombreCommunes: 8
      })
    ).toBe('Intercommunalité Brest Métropole (8 communes)');
  });
});

describe('VUE_LABELS', () => {
  it('should describe the filtered view', () => {
    expect(VUE_LABELS.filtree).toBe('Uniquement les lieux du territoire');
  });

  it('should describe the centered view', () => {
    expect(VUE_LABELS.centree).toBe('Carte centrée sur le territoire');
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
