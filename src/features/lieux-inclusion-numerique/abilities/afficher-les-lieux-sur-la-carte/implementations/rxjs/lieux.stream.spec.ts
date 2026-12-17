import { firstValueFrom, lastValueFrom, type Observable, of, toArray } from 'rxjs';
import { describe, expect, it } from 'vitest';
import type { Vue } from '@/libraries/map';
import { type ZoneIndisponible, zoneIndisponible } from '../../domain/errors';
import type { ElementDeLaCarte, Lieu, LieuxAffiches, PointDuLieu } from '../../domain/lieu';
import type { LieuxForChunk, Regroupeur } from '../../domain/ports';
import { lieuxWithHighlightFrom } from './lieux.stream';

const mediatheque: Lieu = { id: 'mediatheque', nom: 'Médiathèque de Bourges', latitude: 47.081, longitude: 2.398 };
const gare: Lieu = { id: 'gare', nom: 'Point numérique de la gare', latitude: 47.088, longitude: 2.387 };

const UNE_ZONE: Vue['boundingBox'] = [2.41, 47.08, 2.43, 47.09];
const DEUX_ZONES: Vue['boundingBox'] = [2.41, 47.38, 2.43, 47.42];
const ZONE_DE_LA_VUE = [3, 47.1];
const CLE_DE_LA_ZONE = '47.1000,3.0000|';
const CLE_DE_LA_ZONE_SUIVANTE = '47.7000,3.0000|';
const SANS_FILTRE = new URLSearchParams();

const regroupeur = (): Regroupeur => {
  const charges: { points: PointDuLieu[] } = { points: [] };
  const lui: Regroupeur = {
    load: (points) => {
      charges.points = points;
      return lui;
    },
    getClusters: () => [
      ...charges.points,
      {
        type: 'Feature',
        properties: { cluster_id: 7, point_count: charges.points.length },
        geometry: { type: 'Point', coordinates: [2.398, 47.081] }
      }
    ],
    getLeaves: () => charges.points,
    getClusterExpansionZoom: () => 16
  };
  return lui;
};

const source = (reponse: LieuxForChunk) => {
  const demandes: { position: number[]; filtres: string }[] = [];
  const lieuxForChunk: LieuxForChunk = (position, filtres) => {
    demandes.push({ position, filtres: filtres.toString() });
    return reponse(position, filtres);
  };
  return { demandes, lieuxForChunk };
};

const nomsAffiches = (features: ElementDeLaCarte[]): string[] =>
  features.flatMap(({ properties }) => ('nom' in properties ? [properties.nom] : []));

const etapes = async (lieux$: Observable<LieuxAffiches>): Promise<string[][]> =>
  (await firstValueFrom(lieux$.pipe(toArray()))).map(({ features }) => nomsAffiches(features));

const carte = (
  {
    vues,
    survole,
    cache,
    signalements
  }: {
    vues: Vue[];
    survole?: string;
    cache?: Map<string, Lieu[]>;
    signalements?: (readonly ZoneIndisponible[])[];
  },
  lieuxForChunk: LieuxForChunk,
  filtres: URLSearchParams = SANS_FILTRE
): Observable<LieuxAffiches> =>
  lieuxWithHighlightFrom({
    cache: cache ?? new Map(),
    vue$: of(...vues),
    hoveredLieu$: of(survole),
    delaisAvantDeRedemander: [0, 0]
  })(lieuxForChunk, (zones) => signalements?.push(zones))(regroupeur(), filtres);

const refuserDAbord = (refus: number, statut: number): LieuxForChunk => {
  const recues: number[] = [];
  return () => {
    recues.push(statut);
    return Promise.resolve(recues.length <= refus ? zoneIndisponible(statut) : [gare]);
  };
};

describe('lieux de la carte', () => {
  it('should request nothing while the map shows regions or departements', async () => {
    const { demandes, lieuxForChunk } = source(() => Promise.resolve([mediatheque]));

    await etapes(carte({ vues: [{ zoom: 9, boundingBox: UNE_ZONE }] }, lieuxForChunk));

    expect(demandes).toEqual([]);
  });

  it('should request once each zone of the view, with the filters of the page', async () => {
    const { demandes, lieuxForChunk } = source(() => Promise.resolve([mediatheque]));

    await etapes(
      carte({ vues: [{ zoom: 13, boundingBox: DEUX_ZONES }] }, lieuxForChunk, new URLSearchParams('prise_en_charge=Surdité'))
    );

    expect(demandes).toEqual([
      { position: [3, 47.7], filtres: 'prise_en_charge=Surdit%C3%A9' },
      { position: ZONE_DE_LA_VUE, filtres: 'prise_en_charge=Surdit%C3%A9' }
    ]);
  });

  it('should display the same view once', async () => {
    const vue: Vue = { zoom: 13, boundingBox: UNE_ZONE };
    const cache = new Map([
      [CLE_DE_LA_ZONE, [mediatheque]],
      [CLE_DE_LA_ZONE_SUIVANTE, []]
    ]);

    expect(
      await etapes(
        carte(
          { vues: [vue, { zoom: 13, boundingBox: [2.41, 47.08, 2.43, 47.09] }], cache },
          source(() => Promise.resolve([])).lieuxForChunk
        )
      )
    ).toEqual([['Médiathèque de Bourges']]);
  });

  it.each<{ changement: string; suivante: Vue }>([
    { changement: 'zoom', suivante: { zoom: 14, boundingBox: UNE_ZONE } },
    { changement: 'bounds', suivante: { zoom: 13, boundingBox: [2.41, 47.08, 2.43, 47.1] } }
  ])('should display the lieux again when the $changement change', async ({ suivante }) => {
    const cache = new Map([
      [CLE_DE_LA_ZONE, [mediatheque]],
      [CLE_DE_LA_ZONE_SUIVANTE, []]
    ]);

    expect(
      await etapes(
        carte({ vues: [{ zoom: 13, boundingBox: UNE_ZONE }, suivante], cache }, source(() => Promise.resolve([])).lieuxForChunk)
      )
    ).toHaveLength(2);
  });

  it('should display the lieux in cache first, then add the requested ones', async () => {
    const { lieuxForChunk } = source(() => Promise.resolve([gare]));

    expect(
      await etapes(
        carte(
          { vues: [{ zoom: 13, boundingBox: DEUX_ZONES }], cache: new Map([[CLE_DE_LA_ZONE_SUIVANTE, [mediatheque]]]) },
          lieuxForChunk
        )
      )
    ).toEqual([['Médiathèque de Bourges'], ['Médiathèque de Bourges', 'Point numérique de la gare']]);
  });

  it('should add up the lieux of several zones in cache', async () => {
    const cache = new Map([
      [CLE_DE_LA_ZONE, [mediatheque]],
      [CLE_DE_LA_ZONE_SUIVANTE, [gare]]
    ]);

    expect(
      await etapes(
        carte({ vues: [{ zoom: 13, boundingBox: DEUX_ZONES }], cache }, source(() => Promise.resolve([])).lieuxForChunk)
      )
    ).toEqual([['Point numérique de la gare', 'Médiathèque de Bourges']]);
  });

  it('should keep the requested zones in cache', async () => {
    const cache = new Map<string, Lieu[]>();

    await etapes(
      carte({ vues: [{ zoom: 13, boundingBox: DEUX_ZONES }], cache }, source(() => Promise.resolve([gare])).lieuxForChunk)
    );

    expect([...cache.keys()]).toEqual([CLE_DE_LA_ZONE_SUIVANTE, CLE_DE_LA_ZONE]);
  });

  it('should display the other zones when one of them fails', async () => {
    const { lieuxForChunk } = source(([, latitude]) =>
      latitude === 47.7 ? Promise.reject(new Error('Zone indisponible')) : Promise.resolve([gare])
    );

    expect(await etapes(carte({ vues: [{ zoom: 13, boundingBox: DEUX_ZONES }] }, lieuxForChunk))).toEqual([
      [],
      ['Point numérique de la gare']
    ]);
  });

  it('should request again a zone refused by an overloaded server', async () => {
    const signalements: (readonly ZoneIndisponible[])[] = [];
    const { demandes, lieuxForChunk } = source(refuserDAbord(2, 429));

    expect(await etapes(carte({ vues: [{ zoom: 13, boundingBox: UNE_ZONE }], signalements }, lieuxForChunk))).toEqual([
      [],
      ['Point numérique de la gare']
    ]);
    expect(demandes).toHaveLength(3);
    expect(signalements).toEqual([]);
  });

  it('should request only once a zone refused for good', async () => {
    const { demandes, lieuxForChunk } = source(refuserDAbord(1, 403));

    await etapes(carte({ vues: [{ zoom: 13, boundingBox: UNE_ZONE }] }, lieuxForChunk));

    expect(demandes).toHaveLength(1);
  });

  it('should report once all the zones of a view that stay unavailable, without keeping them in cache', async () => {
    const signalements: (readonly ZoneIndisponible[])[] = [];
    const cache = new Map<string, Lieu[]>();
    const { demandes, lieuxForChunk } = source(() => Promise.resolve(zoneIndisponible(503)));

    expect(await etapes(carte({ vues: [{ zoom: 13, boundingBox: DEUX_ZONES }], cache, signalements }, lieuxForChunk))).toEqual([
      []
    ]);
    expect(demandes).toHaveLength(6);
    expect(signalements).toEqual([[zoneIndisponible(503), zoneIndisponible(503)]]);
    expect(cache.size).toBe(0);
  });

  it('should report the zones that could not be reached, with the nature of the failure', async () => {
    const signalements: (readonly ZoneIndisponible[])[] = [];
    const { demandes, lieuxForChunk } = source(([, latitude]) =>
      latitude === 47.7
        ? Promise.reject(new TypeError('Failed to fetch'))
        : Promise.reject(new DOMException('signal timed out', 'TimeoutError'))
    );

    await etapes(carte({ vues: [{ zoom: 13, boundingBox: DEUX_ZONES }], signalements }, lieuxForChunk));

    expect(demandes).toHaveLength(4);
    expect(signalements).toHaveLength(1);
    expect(signalements[0]).toHaveLength(2);
    expect(signalements[0]).toEqual(expect.arrayContaining([zoneIndisponible('reseau'), zoneIndisponible('delai')]));
  });

  it('should not report a request cancelled by the browser', async () => {
    const signalements: (readonly ZoneIndisponible[])[] = [];
    const { demandes, lieuxForChunk } = source(() => Promise.reject(new DOMException('aborted', 'AbortError')));

    await etapes(carte({ vues: [{ zoom: 13, boundingBox: UNE_ZONE }], signalements }, lieuxForChunk));

    expect(demandes).toHaveLength(1);
    expect(signalements).toEqual([]);
  });

  it('should not report the zones of a view already left', async () => {
    const signalements: (readonly ZoneIndisponible[])[] = [];
    const { lieuxForChunk } = source(([, latitude]) =>
      latitude === 47.7 ? Promise.reject(new TypeError('Failed to fetch')) : Promise.resolve([gare])
    );

    await etapes(
      carte(
        {
          vues: [
            { zoom: 13, boundingBox: DEUX_ZONES },
            { zoom: 13, boundingBox: [0, 0, 0, 0] }
          ],
          signalements
        },
        lieuxForChunk
      )
    );

    expect(signalements).toEqual([]);
  });

  it('should display nothing for a view without width', async () => {
    expect(
      await etapes(
        carte({ vues: [{ zoom: 13, boundingBox: [0, 0, 0, 0] }] }, source(() => Promise.resolve([gare])).lieuxForChunk)
      )
    ).toEqual([[]]);
  });

  it('should highlight the cluster of the hovered lieu', async () => {
    const { lieuxForChunk } = source(() => Promise.resolve([gare]));

    expect(
      await lastValueFrom(carte({ vues: [{ zoom: 13, boundingBox: UNE_ZONE }], survole: 'gare' }, lieuxForChunk))
    ).toMatchObject({ highlightedClusterId: 7 });
  });

  it('should highlight no cluster without hovered lieu', async () => {
    const { lieuxForChunk } = source(() => Promise.resolve([gare]));

    expect(await lastValueFrom(carte({ vues: [{ zoom: 13, boundingBox: UNE_ZONE }] }, lieuxForChunk))).toMatchObject({
      highlightedClusterId: undefined
    });
  });
});
