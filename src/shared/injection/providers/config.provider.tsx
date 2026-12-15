'use client';

import type { FC, PropsWithChildren } from 'react';
import { envoyerUnMessageAction } from '@/app/_actions/contact/envoyer-un-message.action';
import { sendIntegrationRequestAction } from '@/app/_actions/integration/prevenir-l-equipe.action';
import { errorReporter } from '@/configuration/telemetry/error-reporter';
import { NAVBAR_CONFIG } from '@/features/brand/abilities/presenter-l-en-tete/action/navbar-config.key';
import { geolocalisationDuNavigateur } from '@/features/cartographie/abilities/controls/implementations/navigateur.geolocalisation';
import { GEOLOCALISATION } from '@/features/cartographie/abilities/controls/injection/geolocalisation.key';
import { SEARCH_SOURCES } from '@/features/cartographie/abilities/search/injection/search-sources.key';
import { searchSources } from '@/features/cartographie/abilities/search/search-sources';
import { ENVOYER_UN_MESSAGE_ACTION } from '@/features/contact/abilities/envoyer-un-message/action/envoyer-un-message.key';
import { ContactAction } from '@/features/contact/abilities/envoyer-un-message/ui/slots/ContactAction.slot';
import { TERRITOIRE_SOURCE } from '@/features/integration/abilities/integrer-la-cartographie/action/territoire-source.key';
import { geoplateformeTerritoireSource } from '@/features/integration/abilities/integrer-la-cartographie/implementations/geoplateforme/territoire-source.query';
import { SEND_INTEGRATION_REQUEST_ACTION } from '@/features/integration/action/prevenir-l-equipe.key';
import { provide } from '@/libraries/injection';
import { THEME_COLORS } from '@/libraries/map';
import { getThemeColors } from '@/shared/ui';
import { API_BASE_URL } from '../keys/api-base-url.key';
import { CONTACT_ACTION } from '../keys/contact-action.key';
import { ERROR_REPORTER } from '../keys/error-reporter.key';
import { TERRITOIRE_FILTER } from '../keys/territoire-filter.key';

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
  provide(SEARCH_SOURCES, searchSources);
  provide(GEOLOCALISATION, geolocalisationDuNavigateur);
  provide(THEME_COLORS, getThemeColors);
  provide(ENVOYER_UN_MESSAGE_ACTION, envoyerUnMessageAction);
  provide(CONTACT_ACTION, ContactAction);
  provide(TERRITOIRE_SOURCE, geoplateformeTerritoireSource);
  provide(SEND_INTEGRATION_REQUEST_ACTION, sendIntegrationRequestAction);

  return children;
};
