'use client';

import type { FC, PropsWithChildren } from 'react';
import { envoyerUnMessageAction } from '@/app/_actions/contact/envoyer-un-message.action';
import { prevenirLEquipeAction } from '@/app/_actions/integration/prevenir-l-equipe.action';
import { errorReporter } from '@/configuration/telemetry/error-reporter';
import { ERROR_REPORTER } from '@/configuration/telemetry/error-reporter/error-reporter.key';
import { CONTACT_ACTION } from '@/features/brand/abilities/presenter-l-en-tete/action/contact-action.key';
import { NAVBAR_CONFIG } from '@/features/brand/abilities/presenter-l-en-tete/action/navbar-config.key';
import { SEARCH_SOURCES } from '@/features/cartographie/abilities/rechercher-un-lieu-ou-une-adresse/action/search-sources.key';
import { GEOLOCALISATION } from '@/features/cartographie/abilities/se-geolocaliser/action/geolocalisation.key';
import { geolocalisationDuNavigateur } from '@/features/cartographie/abilities/se-geolocaliser/implementations/navigateur/geolocalisation.query';
import { ENVOYER_UN_MESSAGE_ACTION } from '@/features/contact/abilities/envoyer-un-message/action/envoyer-un-message.key';
import { ContactAction } from '@/features/contact/abilities/envoyer-un-message/ui/slots/ContactAction.slot';
import { TERRITOIRE_SOURCE } from '@/features/integration/abilities/integrer-la-cartographie/action/territoire-source.key';
import { geoplateformeTerritoireSource } from '@/features/integration/abilities/integrer-la-cartographie/implementations/geoplateforme/territoire-source.query';
import { PREVENIR_L_EQUIPE_ACTION } from '@/features/integration/action/prevenir-l-equipe.key';
import { TERRITOIRE_FILTER } from '@/libraries/filtre-de-territoire';
import { API_BASE_URL } from '@/libraries/inclusion-numerique-api/api-base-url.key';
import { provide } from '@/libraries/injection';
import { getThemeColors, THEME_COLORS } from '@/libraries/map';

const chargerLesSourcesDeRecherche = () =>
  import('@/features/cartographie/abilities/rechercher-un-lieu-ou-une-adresse/implementations/http/search-sources.query').then(
    ({ searchSources }) => searchSources
  );

export const ConfigProvider: FC<PropsWithChildren> = ({ children }) => {
  provide(API_BASE_URL, '/api');
  provide(ERROR_REPORTER, errorReporter);
  provide(NAVBAR_CONFIG, {
    logoUrl: '/images/app-logo.svg',
    appName: "Lieux d'inclusion numérique",
    helpLabel: 'Aide',
    integrationUrl: '/integrer'
  });
  provide(TERRITOIRE_FILTER, {});
  provide(SEARCH_SOURCES, chargerLesSourcesDeRecherche);
  provide(GEOLOCALISATION, geolocalisationDuNavigateur);
  provide(THEME_COLORS, getThemeColors);
  provide(ENVOYER_UN_MESSAGE_ACTION, envoyerUnMessageAction);
  provide(CONTACT_ACTION, ContactAction);
  provide(TERRITOIRE_SOURCE, geoplateformeTerritoireSource);
  provide(PREVENIR_L_EQUIPE_ACTION, prevenirLEquipeAction);

  return children;
};
