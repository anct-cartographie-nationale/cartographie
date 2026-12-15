import { type ReactNode, useMemo } from 'react';
import { type Departement, departements, type Region, regions } from '@/libraries/collectivites';
import type { LieuDetails, LieuListItem } from '@/libraries/inclusion-numerique-api/types';
import { inject, provide } from '@/libraries/injection';
import { MAP_CONFIG } from '@/libraries/map';
import { temoin } from '@/libraries/temoin';
import { Recus } from '@/libraries/temoin/components';
import type { AllStats, CartographieApi } from './api';
import { CARTE, CARTOGRAPHIE_API, type CarteProps } from './injection';

const adresseABourges = {
  numero_voie: '12',
  repetition: '',
  nom_voie: 'rue Moyenne',
  commune: 'Bourges',
  code_postal: '18000',
  code_insee: '18033'
};

const lieux: LieuListItem[] = [
  {
    id: 'mediatheque-de-bourges',
    region: 'centre-val-de-loire',
    departement: 'cher',
    nom: 'Médiathèque de Bourges',
    adresse: adresseABourges,
    telephone: '02 48 00 00 01',
    horaires: 'Mo-Fr 09:00-18:00',
    isConum: true
  },
  {
    id: 'france-services-de-vierzon',
    region: 'centre-val-de-loire',
    departement: 'cher',
    nom: 'France services de Vierzon',
    adresse: { ...adresseABourges, numero_voie: '3', nom_voie: 'place de la Mairie', commune: 'Vierzon', code_postal: '18100' },
    isByAppointment: true,
    isFranceServices: true
  }
];

const mediatheque: LieuDetails = {
  id: 'mediatheque-de-bourges',
  nom: 'Médiathèque de Bourges',
  fuseauHoraire: 'Europe/Paris',
  osmOpeningHours: 'Mo-Fr 09:00-12:00,14:00-18:00',
  adresse: '12 rue Moyenne, 18000 Bourges',
  region: 'centre-val-de-loire',
  departement: 'cher',
  labels: ['Conseillers numériques'],
  source: 'Coop numérique',
  dateMaj: '2026-05-20',
  services: {
    competences: ['Maîtrise des outils numériques du quotidien'],
    cultureNumerique: [],
    materielInformatique: []
  },
  typesAccompagnement: ['Accompagnement individuel'],
  publicsSpecifiques: [],
  prisesEnChargeSpecifiques: [],
  fraisACharge: ['Gratuit'],
  modalitesAcces: ['Se présenter'],
  mediateurs: []
};

const lieuHorsTerritoire: LieuDetails = { ...mediatheque, id: 'lieu-hors-territoire', region: '', departement: '' };

const fiches = new Map([
  [mediatheque.id, mediatheque],
  [lieuHorsTerritoire.id, lieuHorsTerritoire]
]);

const statistiques: AllStats = {
  regions: (regions as Region[])
    .filter(({ slug }) => slug === 'centre-val-de-loire')
    .map((region) => ({ ...region, nombreLieux: lieux.length })),
  departements: (departements as Departement[])
    .filter(({ code }) => code === '18')
    .map((departement) => ({ ...departement, nombreLieux: lieux.length }))
};

const reponse = { lieux, totalLieux: lieux.length };

const apiTemoin = () => {
  const appels = temoin<string>();
  const appeler = <TReponse,>(appel: string, valeur: TReponse): Promise<TReponse> => {
    appels.recevoir(appel);
    return Promise.resolve(valeur);
  };

  const api: CartographieApi = {
    fetchAllStats: (filtres) => appeler(`statistiques ?${filtres}`, statistiques),
    fetchTotalLieux: (filtres) => appeler(`total ?${filtres}`, lieux.length),
    fetchRegionTotalLieux: (region, filtres) => appeler(`total de ${region} ?${filtres}`, lieux.length),
    fetchDepartementLieux: (departement, page, taille, filtres) =>
      appeler(`lieux du département ${departement}, page ${page} par ${taille} ?${filtres}`, reponse),
    fetchLieuxAutour: (page, taille, filtres) => appeler(`lieux autour, page ${page} par ${taille} ?${filtres}`, reponse),
    fetchAllLieux: (page, taille, filtres) => appeler(`lieux, page ${page} par ${taille} ?${filtres}`, reponse),
    fetchRegionLieux: (region, page, taille, filtres) =>
      appeler(`lieux de la région ${region}, page ${page} par ${taille} ?${filtres}`, reponse),
    fetchLieu: (id) => appeler(`lieu ${id}`, fiches.get(id) ?? null),
    fetchSources: () => appeler('sources', ['Coop numérique', 'France services'])
  };

  return { api, appels };
};

const CarteTemoin = ({ regions: regionsSurLaCarte, departements: departementsSurLaCarte }: CarteProps) => {
  const { latitude, longitude, zoom } = inject(MAP_CONFIG);

  return (
    <section aria-label='Carte' className='p-4'>
      <ul aria-label='Régions sur la carte'>
        {regionsSurLaCarte.map(({ code, nom, nombreLieux }) => (
          <li key={code}>{`${nom} : ${nombreLieux} lieux`}</li>
        ))}
      </ul>
      <ul aria-label='Départements sur la carte'>
        {departementsSurLaCarte.map(({ code, nom, nombreLieux }) => (
          <li key={code}>{`${nom} : ${nombreLieux} lieux`}</li>
        ))}
      </ul>
      <output aria-label='Position de la carte'>{`${latitude} ${longitude} ${zoom}`}</output>
    </section>
  );
};

export const AvecApiEtCarteTemoins = ({ children }: { children: ReactNode }) => {
  const { api, appels } = useMemo(apiTemoin, []);
  provide(CARTOGRAPHIE_API, api);
  provide(CARTE, CarteTemoin);

  return (
    <>
      {children}
      <Recus de={appels} libelle='Appels à l’API' />
    </>
  );
};
