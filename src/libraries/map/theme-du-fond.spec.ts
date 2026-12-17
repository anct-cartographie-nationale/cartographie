import { describe, expect, it } from 'vitest';
import { couleursDuFond, PALETTE_SOMBRE } from './theme-du-fond';

const COUCHES = [{ id: 'hydro surfacique', paint: { 'fill-color': '#97CDD5', 'fill-opacity': 1 } }, { id: 'vide' }];

describe('couleursDuFond', () => {
  it('garde les couleurs d’origine en thème clair', () => {
    expect(couleursDuFond(COUCHES, false)).toEqual([
      { couche: 'hydro surfacique', propriete: 'fill-color', valeur: '#97CDD5' }
    ]);
  });

  it('remplace les couleurs en thème sombre, sans toucher au reste', () => {
    expect(couleursDuFond(COUCHES, true)).toEqual([
      { couche: 'hydro surfacique', propriete: 'fill-color', valeur: PALETTE_SOMBRE.eau }
    ]);
  });
});
