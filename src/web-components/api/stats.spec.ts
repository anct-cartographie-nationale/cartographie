import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { API_BASE_URL } from '@/libraries/inclusion-numerique-api/api-base-url.key';
import { provide } from '@/libraries/injection';
import { apiHttp, buildExportUrl } from './stats';

const statistiques = { regions: [], departements: [] };
const lieux = { lieux: [], totalLieux: 3 };
const fiche = { id: 'mediatheque de bourges', nom: 'Médiathèque de Bourges' };

const reponses = new Map<string, { statut: number; corps: unknown }>([
  ['/api/stats?services=Aide', { statut: 200, corps: statistiques }],
  ['/api/stats/total?services=Aide', { statut: 200, corps: { totalLieux: 42 } }],
  ['/api/stats/regions/bretagne?services=Aide', { statut: 200, corps: { totalLieux: 7 } }],
  ['/api/lieux/departement/18?services=Aide&page=2&limit=10', { statut: 200, corps: lieux }],
  ['/api/lieux/departement/18?page=1&limit=10', { statut: 200, corps: lieux }],
  ['/api/lieux/autour?lat=47&lng=2&page=3&limit=10', { statut: 200, corps: lieux }],
  ['/api/lieux/autour?page=1&limit=10', { statut: 200, corps: lieux }],
  ['/api/lieux?page=1&limit=24', { statut: 200, corps: lieux }],
  ['/api/lieux/region/bretagne?page=1&limit=24', { statut: 200, corps: lieux }],
  ['/api/lieux/mediatheque%20de%20bourges', { statut: 200, corps: fiche }],
  ['/api/lieux/lieu-inconnu', { statut: 404, corps: {} }],
  ['/api/sources', { statut: 200, corps: { sources: ['Coop numérique'] } }],
  ['/sans-sources/sources', { statut: 200, corps: {} }]
]);

const PANNE = { statut: 500, corps: {} };

const serveur: Server = createServer((requete, reponse) => {
  const { statut, corps } = reponses.get(requete.url ?? '') ?? PANNE;
  reponse.writeHead(statut, { 'content-type': 'application/json' }).end(JSON.stringify(corps));
});

const adresse = () => `http://127.0.0.1:${(serveur.address() as AddressInfo).port}`;

const filtres = new URLSearchParams({ services: 'Aide' });

beforeAll(() => new Promise<void>((resolve) => serveur.listen(0, '127.0.0.1', resolve)));

afterAll(() => new Promise<void>((resolve) => serveur.close(() => resolve())));

describe('API de la cartographie appelée par HTTP depuis le web component', () => {
  beforeEach(() => {
    provide(API_BASE_URL, `${adresse()}/api`);
  });

  it('lit les statistiques de la carte pour les filtres donnés', async () => {
    expect(await apiHttp.fetchAllStats(filtres)).toEqual(statistiques);
  });

  it('lit le total national des lieux', async () => {
    expect(await apiHttp.fetchTotalLieux(filtres)).toBe(42);
  });

  it("lit le total des lieux d'une région", async () => {
    expect(await apiHttp.fetchRegionTotalLieux('bretagne', filtres)).toBe(7);
  });

  it("lit la page demandée des lieux d'un département", async () => {
    expect(await apiHttp.fetchDepartementLieux('18', 2, 10, filtres)).toEqual(lieux);
  });

  it("lit la première page de dix lieux d'un département par défaut", async () => {
    expect(await apiHttp.fetchDepartementLieux('18')).toEqual(lieux);
  });

  it("lit la page demandée des lieux autour d'une position", async () => {
    expect(await apiHttp.fetchLieuxAutour(3, 10, new URLSearchParams({ lat: '47', lng: '2' }))).toEqual(lieux);
  });

  it('lit la première page de dix lieux autour par défaut', async () => {
    expect(await apiHttp.fetchLieuxAutour()).toEqual(lieux);
  });

  it('lit la première page de 24 lieux de France par défaut', async () => {
    expect(await apiHttp.fetchAllLieux()).toEqual(lieux);
  });

  it("lit la première page de 24 lieux d'une région par défaut", async () => {
    expect(await apiHttp.fetchRegionLieux('bretagne')).toEqual(lieux);
  });

  it("lit la fiche d'un lieu dont l'identifiant est encodé dans l'adresse", async () => {
    expect(await apiHttp.fetchLieu('mediatheque de bourges')).toEqual(fiche);
  });

  it("ne trouve aucune fiche pour un lieu que l'API ne connaît pas", async () => {
    expect(await apiHttp.fetchLieu('lieu-inconnu')).toBeNull();
  });

  it('lit les sources des lieux', async () => {
    expect(await apiHttp.fetchSources()).toEqual(['Coop numérique']);
  });

  it("construit l'adresse d'export sans filtre", () => {
    expect(buildExportUrl('/lieux/exporter')).toBe(`${adresse()}/api/lieux/exporter`);
  });

  it("construit l'adresse d'export avec les filtres", () => {
    expect(buildExportUrl('/lieux/exporter', filtres)).toBe(`${adresse()}/api/lieux/exporter?services=Aide`);
  });
});

describe('API de la cartographie sans source déclarée', () => {
  beforeEach(() => {
    provide(API_BASE_URL, `${adresse()}/sans-sources`);
  });

  it("ne propose aucune source quand l'API n'en donne pas", async () => {
    expect(await apiHttp.fetchSources()).toEqual([]);
  });
});

describe('API de la cartographie en panne', () => {
  beforeEach(() => {
    provide(API_BASE_URL, `${adresse()}/panne`);
  });

  it('signale les statistiques indisponibles', async () => {
    await expect(apiHttp.fetchAllStats()).rejects.toThrow('Failed to fetch stats');
  });

  it('signale le total national indisponible', async () => {
    await expect(apiHttp.fetchTotalLieux()).rejects.toThrow('Failed to fetch total lieux');
  });

  it("signale le total d'une région indisponible", async () => {
    await expect(apiHttp.fetchRegionTotalLieux('bretagne')).rejects.toThrow('Failed to fetch region total lieux');
  });

  it("signale les lieux d'un département indisponibles", async () => {
    await expect(apiHttp.fetchDepartementLieux('18')).rejects.toThrow('Failed to fetch departement lieux');
  });

  it('signale les lieux autour indisponibles', async () => {
    await expect(apiHttp.fetchLieuxAutour()).rejects.toThrow('Failed to fetch lieux autour');
  });

  it('signale les lieux de France indisponibles', async () => {
    await expect(apiHttp.fetchAllLieux()).rejects.toThrow('Failed to fetch lieux');
  });

  it("signale les lieux d'une région indisponibles", async () => {
    await expect(apiHttp.fetchRegionLieux('bretagne')).rejects.toThrow('Failed to fetch region lieux');
  });

  it("signale la fiche d'un lieu indisponible", async () => {
    await expect(apiHttp.fetchLieu('mediatheque')).rejects.toThrow('Failed to fetch lieu');
  });

  it('signale les sources indisponibles', async () => {
    await expect(apiHttp.fetchSources()).rejects.toThrow('Failed to fetch sources');
  });
});
