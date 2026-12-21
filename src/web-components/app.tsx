import { Toaster } from '@arckit/daisyui/blocks-client';
import { createNoopReporter } from '@arckit/telemetry/error-reporter';
import { RouterProvider } from '@tanstack/react-router';
import { type FC, useMemo } from 'react';
import { ERROR_REPORTER } from '@/configuration/telemetry/error-reporter/error-reporter.key';
import { EVENT_TRACKER_CONFIG } from '@/configuration/telemetry/event-tracker';
import { CONTACT_ACTION } from '@/features/brand/abilities/presenter-l-en-tete/action/contact-action.key';
import { NAVBAR_CONFIG } from '@/features/brand/abilities/presenter-l-en-tete/action/navbar-config.key';
import { MAP_STYLE } from '@/features/cartographie/abilities/explorer-la-carte/action/map-style.key';
import { carteFacileMapStyle } from '@/features/cartographie/abilities/explorer-la-carte/implementations/carte-facile/map-style.adapter';
import { SEARCH_SOURCES } from '@/features/cartographie/abilities/rechercher-un-lieu-ou-une-adresse/action/search-sources.key';
import { GEOLOCALISATION } from '@/features/cartographie/abilities/se-geolocaliser/action/geolocalisation.key';
import { geolocalisationDuNavigateur } from '@/features/cartographie/abilities/se-geolocaliser/implementations/navigateur/geolocalisation.query';
import { ContactAction } from '@/features/contact/abilities/envoyer-un-message/ui/slots/ContactAction.slot';
import { EditLieuAction } from '@/features/contact/abilities/signaler-une-erreur/ui/slots/EditLieuAction.slot';
import { LIEUX_SUR_LA_CARTE } from '@/features/lieux-inclusion-numerique/abilities/afficher-les-lieux-sur-la-carte/action/lieux-sur-la-carte.key';
import {
  fetchLieuxForChunk,
  signalerZonesIndisponibles
} from '@/features/lieux-inclusion-numerique/abilities/afficher-les-lieux-sur-la-carte/implementations/api/lieux-for-chunk.query';
import { lieuxWithHighlight } from '@/features/lieux-inclusion-numerique/abilities/afficher-les-lieux-sur-la-carte/implementations/rxjs/lieux.stream';
import { creerSupercluster } from '@/features/lieux-inclusion-numerique/abilities/afficher-les-lieux-sur-la-carte/implementations/supercluster/supercluster.adapter';
import { EDIT_LIEU_ACTION } from '@/features/lieux-inclusion-numerique/abilities/consulter-la-fiche-d-un-lieu/action/edit-lieu-action.key';
import { TERRITOIRE_FILTER } from '@/libraries/filtre-de-territoire';
import { API_BASE_URL } from '@/libraries/inclusion-numerique-api/api-base-url.key';
import { provide } from '@/libraries/injection';
import { getThemeColors, invalidateMapLocationIfChanged, MAP_CONFIG, THEME_COLORS } from '@/libraries/map';
import { type Attributs, configurationDepuisAttributs } from './configuration';
import { SITE_URL } from './injection';
import { createAppRouter } from './router';

const chargerLesSourcesDeRecherche = () =>
  import('@/features/cartographie/abilities/rechercher-un-lieu-ou-une-adresse/implementations/http/search-sources.query').then(
    ({ searchSources }) => searchSources
  );

const lieuxSurLaCarte = {
  creerSupercluster,
  lieuxWithHighlight$: lieuxWithHighlight(fetchLieuxForChunk, signalerZonesIndisponibles)
};

export const App: FC<Attributs> = (attributs) => {
  const configuration = configurationDepuisAttributs(attributs);

  provide(API_BASE_URL, configuration.apiUrl);
  provide(ERROR_REPORTER, createNoopReporter());
  provide(SITE_URL, configuration.siteUrl);
  provide(NAVBAR_CONFIG, configuration.navbar);
  provide(MAP_CONFIG, configuration.carte);
  invalidateMapLocationIfChanged(configuration.carte);
  provide(TERRITOIRE_FILTER, configuration.territoires);
  provide(EVENT_TRACKER_CONFIG, configuration.suiviDAudience);
  provide(THEME_COLORS, getThemeColors);
  provide(MAP_STYLE, carteFacileMapStyle);
  provide(LIEUX_SUR_LA_CARTE, lieuxSurLaCarte);
  provide(SEARCH_SOURCES, chargerLesSourcesDeRecherche);
  provide(GEOLOCALISATION, geolocalisationDuNavigateur);
  provide(CONTACT_ACTION, ContactAction);
  provide(EDIT_LIEU_ACTION, EditLieuAction);

  const router = useMemo(() => createAppRouter(configuration.routeInitiale), [configuration.routeInitiale]);

  return (
    <>
      <Toaster directionY='toast-top' directionX='toast-center' />
      <RouterProvider router={router} />
    </>
  );
};
