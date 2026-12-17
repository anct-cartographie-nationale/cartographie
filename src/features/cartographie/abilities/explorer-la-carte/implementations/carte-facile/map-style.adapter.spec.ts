import { describe, expect, it } from 'vitest';
import { couleursDuFond, PALETTE_SOMBRE } from '@/libraries/map';
import { carteFacileMapStyle } from './map-style.adapter';

const FOND = carteFacileMapStyle.couches;

const couleurDe = (id: string, propriete: string) =>
  couleursDuFond(FOND, true).find((couleur) => couleur.couche === id && couleur.propriete === propriete)?.valeur;

describe('fond de carte de l’IGN en thème sombre', () => {
  it.each([
    ['le sol', 'background', 'background-color', PALETTE_SOMBRE.sol],
    ['une rivière', "réseau hydro - cours d'eau large ", 'line-color', PALETTE_SOMBRE.eau],
    ['un lac', 'hydro surfacique', 'fill-color', PALETTE_SOMBRE.eau],
    ['une forêt', 'ocs - vegetation - forêt ouverte', 'fill-color', PALETTE_SOMBRE.bois],
    ['un marais', 'ocs - vegetation - marais', 'fill-color', PALETTE_SOMBRE.zoneHumide],
    ['une rue', 'Routier a niveau - filet interieur - route locale', 'line-color', PALETTE_SOMBRE.rue],
    ['le bord d’une rue', 'Routier a niveau - filet extérieur - route locale', 'line-color', PALETTE_SOMBRE.rueContour],
    ['une autoroute', 'Routier a niveau - filet interieur - autoroute', 'line-color', PALETTE_SOMBRE.autoroute],
    ['un bâtiment', 'bati surfacique', 'fill-color', PALETTE_SOMBRE.bati],
    ['le contour d’un bâtiment', 'bati surfacique', 'fill-outline-color', PALETTE_SOMBRE.batiContour],
    ['une voie ferrée', 'Ferre a niveau - voie normale', 'line-color', PALETTE_SOMBRE.rail],
    ['le nom d’une commune', 'toponyme localite importance 3', 'text-color', PALETTE_SOMBRE.texte],
    ['le tour du nom d’une commune', 'toponyme localite importance 3', 'text-halo-color', PALETTE_SOMBRE.halo],
    ['le nom d’une rue', 'toponyme - odonyme desabrégé', 'text-color', PALETTE_SOMBRE.texteDeRue],
    ['le nom d’une mer', 'toponyme - hydro ponc ocean', 'text-color', PALETTE_SOMBRE.texteDeLEau]
  ])('donne sa couleur sombre à %s', (_, id, propriete, attendue) => {
    expect(couleurDe(id, propriete)).toBe(attendue);
  });

  it('ne laisse aucune couleur claire au fond sombre', () => {
    expect(
      couleursDuFond(FOND, true).filter(({ valeur }) => !new Set<unknown>(Object.values(PALETTE_SOMBRE)).has(valeur))
    ).toEqual([]);
  });

  it('répartit toutes les couches dans la palette', () => {
    const couleurs = couleursDuFond(FOND, true).map(({ valeur }) => valeur);

    expect(
      Object.fromEntries(
        Object.entries(PALETTE_SOMBRE).map(([nom, attendue]) => [
          nom,
          couleurs.filter((couleur) => couleur === attendue).length
        ])
      )
    ).toEqual({
      autoroute: 9,
      bati: 3,
      batiContour: 12,
      bois: 2,
      chemin: 15,
      eau: 20,
      halo: 84,
      limite: 4,
      limiteDeCommune: 1,
      parc: 8,
      rail: 25,
      relief: 9,
      rue: 39,
      rueContour: 49,
      sol: 5,
      solBati: 4,
      texte: 23,
      texteDeLEau: 16,
      texteDeRue: 7,
      texteDiscret: 31,
      texteDuRelief: 13,
      texteVert: 14,
      zoneHumide: 8
    });
  });
});
