import { Before, type DataTable, Given } from '@cucumber/cucumber';
import { type FiltersSchema, filtersSchema, type LieuxRouteResponse } from '@/libraries/inclusion-numerique-api';
import { inMemoryLieuxSource, type LieuxSource } from '@/libraries/lieux-cache';

type Lieu = LieuxRouteResponse[number];

const MAINTENANT_PAR_DEFAUT = '2026-12-14T10:00:00Z';

const etat: { lieux: LieuxRouteResponse; maintenant: Date } = { lieux: [], maintenant: new Date(MAINTENANT_PAR_DEFAUT) };

export const liste = (valeur: string | undefined): string[] =>
  (valeur ?? '')
    .split(',')
    .map((element) => element.trim())
    .filter((element) => element !== '');

const renseigne = (valeur: string | undefined): valeur is string => valeur != null && valeur !== '';

const texte = <C extends string>(cle: C, valeur: string | undefined): Partial<Record<C, string>> =>
  renseigne(valeur) ? ({ [cle]: valeur } as Record<C, string>) : {};

const nombre = <C extends string>(cle: C, valeur: string | undefined): Partial<Record<C, number>> =>
  renseigne(valeur) ? ({ [cle]: Number(valeur) } as Record<C, number>) : {};

const lieuDuTableau = (ligne: Record<string, string>, index: number): Lieu => ({
  id: ligne['id'] ?? `lieu-${index + 1}`,
  nom: ligne['nom'] ?? '',
  pivot: '',
  adresse: {
    commune: ligne['commune'] ?? '',
    nom_voie: ligne['voie'] ?? '',
    code_insee: ligne['code INSEE'] ?? '',
    repetition: '',
    code_postal: ligne['code postal'] ?? '',
    numero_voie: ''
  },
  date_maj: ligne['mise à jour'] ?? '2026-01-01',
  source: ligne['source'] ?? 'specification',
  services: liste(ligne['services']),
  dispositif_programmes_nationaux: liste(ligne['dispositifs']),
  ...texte('id_cartographie_nationale', ligne['ancien identifiant']),
  ...nombre('latitude', ligne['latitude']),
  ...nombre('longitude', ligne['longitude']),
  ...texte('horaires', ligne['horaires']),
  ...texte('telephone', ligne['téléphone']),
  ...texte('prise_rdv', ligne['prise de rendez-vous'])
});

export const lieuxReferences = (): LieuxSource => inMemoryLieuxSource(etat.lieux);

export const maintenant = (): Date => etat.maintenant;

export const filtresDuTableau = (filtres?: DataTable): FiltersSchema => filtersSchema.parse(filtres?.rowsHash() ?? {});

Before(() => {
  etat.lieux = [];
  etat.maintenant = new Date(MAINTENANT_PAR_DEFAUT);
});

Given('nous sommes le {string}', (instant: string) => {
  etat.maintenant = new Date(instant);
});

Given('les lieux :', (lieux: DataTable) => {
  etat.lieux = lieux.hashes().map(lieuDuTableau);
});
