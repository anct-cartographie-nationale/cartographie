import type { LieuxRouteResponse } from '@/libraries/inclusion-numerique-api';

export const mediathequeDeBourges: LieuxRouteResponse[number] = {
  id: 'mediatheque-de-bourges',
  nom: 'Médiathèque de Bourges',
  pivot: '21180033300018',
  adresse: {
    numero_voie: '12',
    repetition: '',
    nom_voie: 'rue Moyenne',
    commune: 'Bourges',
    code_postal: '18000',
    code_insee: '18033'
  },
  latitude: 47.0811,
  longitude: 2.3988,
  telephone: '+33248000001',
  horaires: 'Mo-Fr 09:00-18:00',
  date_maj: '2026-01-01',
  source: 'Conseiller Numérique',
  services: ['Aide aux démarches administratives'],
  dispositif_programmes_nationaux: ['Conseillers numériques']
};

export const franceServicesDeVierzon: LieuxRouteResponse[number] = {
  id: 'france-services-de-vierzon',
  nom: 'France services de Vierzon',
  pivot: '21180279300015',
  adresse: {
    numero_voie: '3',
    repetition: '',
    nom_voie: 'place de la Mairie',
    commune: 'Vierzon',
    code_postal: '18100',
    code_insee: '18279'
  },
  latitude: 47.2219,
  longitude: 2.0686,
  date_maj: '2026-01-01',
  source: 'France Services',
  services: ['Accompagner les démarches de santé'],
  dispositif_programmes_nationaux: ['France Services']
};

const espaceNumeriqueDeLyon: LieuxRouteResponse[number] = {
  id: 'espace-numerique-de-lyon',
  nom: 'Espace numérique de Lyon',
  pivot: '21690123100011',
  adresse: {
    numero_voie: '1',
    repetition: '',
    nom_voie: 'place de la Comédie',
    commune: 'Lyon',
    code_postal: '69001',
    code_insee: '69123'
  },
  latitude: 45.7676,
  longitude: 4.8364,
  date_maj: '2026-01-01',
  source: 'Coop',
  services: ['Aide aux démarches administratives']
};

export const lieux: LieuxRouteResponse = [mediathequeDeBourges, franceServicesDeVierzon, espaceNumeriqueDeLyon];
