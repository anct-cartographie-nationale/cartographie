import { ThemeProvider } from '@arckit/daisyui/theme';
import { QueryClient, QueryClientProvider, useQuery } from '@tanstack/react-query';
import { type FC, type ReactNode, useMemo, useState } from 'react';
import { MapProvider } from 'react-map-gl/maplibre';
import { EventTracker } from '@/configuration/telemetry/event-tracker';
import { Navbar } from '@/features/brand/abilities/presenter-l-en-tete/ui/slots/Navbar.slot';
import { SearchAddress } from '@/features/cartographie/abilities/rechercher-un-lieu-ou-une-adresse/ui/slots/SearchAddress.slot';
import { Geolocate } from '@/features/cartographie/abilities/se-geolocaliser/ui/slots/Geolocate.slot';
import { BesoinsFilters } from '@/features/lieux-inclusion-numerique/abilities/filtrer-les-lieux/ui/slots/BesoinsFilters.slot';
import { DisponibiliteFilters } from '@/features/lieux-inclusion-numerique/abilities/filtrer-les-lieux/ui/slots/DisponibiliteFilters.slot';
import { DispositifsFilters } from '@/features/lieux-inclusion-numerique/abilities/filtrer-les-lieux/ui/slots/DispositifsFilters.slot';
import { PublicCibleFilters } from '@/features/lieux-inclusion-numerique/abilities/filtrer-les-lieux/ui/slots/PublicCibleFilters.slot';
import { TerritoiresPrioritairesFilters } from '@/features/lieux-inclusion-numerique/abilities/filtrer-les-lieux/ui/slots/TerritoiresPrioritairesFilters.slot';
import { inject } from '@/libraries/injection';
import { setRequetesEnCours } from '@/libraries/map';
import { useTap } from '@/libraries/reactivity';
import { CARTOGRAPHIE_API } from './injection';
import { requetesEnCours$ } from './requetes-en-cours.stream';

type WebComponentLayoutProps = {
  children: ReactNode;
};

const MINUTES_AVANT_PEREMPTION = 5;

const MILLISECONDES_PAR_SECONDE = 1000;

const nouveauClientDeRequetes = () =>
  new QueryClient({
    defaultOptions: { queries: { staleTime: MINUTES_AVANT_PEREMPTION * 60 * MILLISECONDES_PAR_SECONDE, retry: 1 } }
  });

const DisponibiliteFiltersWithSources: FC = () => {
  const { fetchSources } = inject(CARTOGRAPHIE_API);
  const { data: sources } = useQuery({ queryKey: ['sources'], queryFn: fetchSources });
  return <DisponibiliteFilters sources={sources ?? []} />;
};

export const WebComponentLayout: FC<WebComponentLayoutProps> = ({ children }) => {
  const [queryClient] = useState(nouveauClientDeRequetes);
  useTap(
    useMemo(() => requetesEnCours$(queryClient), [queryClient]),
    setRequetesEnCours
  );

  return (
    <QueryClientProvider client={queryClient}>
      <EventTracker />
      <ThemeProvider
        attribute='data-theme'
        defaultTheme='light'
        enableSystem={false}
        storageKey='theme-de-la-cartographie'
        disableTransitionOnChange
      >
        <MapProvider>
          <div className='h-full flex flex-col'>
            <Navbar
              searchSlot={
                <div className='flex gap-2'>
                  <SearchAddress className='sm:w-100 w-full pr-0' />
                  <Geolocate />
                </div>
              }
              filtersSlot={
                <>
                  <BesoinsFilters />
                  <PublicCibleFilters />
                  <DisponibiliteFiltersWithSources />
                  <DispositifsFilters />
                  <TerritoiresPrioritairesFilters />
                </>
              }
            />
            {children}
          </div>
        </MapProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
};
