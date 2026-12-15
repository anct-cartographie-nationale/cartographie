import { describe, expect, it } from 'vitest';
import { lignesDuMessageDErreur, messageDExport } from './export.presenter';

describe('export presenter', () => {
  it('should announce the export of the lieux', () => {
    expect(messageDExport(2000)).toBe('Export de 2000 lieux en cours…');
  });

  it('should warn that an export of more than 2000 lieux takes time', () => {
    expect(messageDExport(2001)).toBe('Export de 2001 lieux en cours… Cela peut prendre un peu de temps.');
  });

  it('should write each sentence of the error on its own line', () => {
    expect(lignesDuMessageDErreur('Trop de lieux. Ajoutez un filtre. Ou réessayez')).toStrictEqual([
      { texte: 'Trop de lieux.', retourALaLigne: true },
      { texte: 'Ajoutez un filtre.', retourALaLigne: true },
      { texte: 'Ou réessayez', retourALaLigne: false }
    ]);
  });

  it('should keep a single sentence on one line', () => {
    expect(lignesDuMessageDErreur('Export impossible')).toStrictEqual([{ texte: 'Export impossible', retourALaLigne: false }]);
  });
});
