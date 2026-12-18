import { ThemeChanger } from '@arckit/daisyui/blocks-client';
import { layoutBuilder, withSearchParamsFromHeaders } from '@arckit/nextjs/layout';
import type { Metadata } from 'next';
import { Navbar } from '@/features/brand/abilities/presenter-l-en-tete/ui/slots/Navbar.slot';
import { SearchAddress } from '@/features/cartographie/abilities/rechercher-un-lieu-ou-une-adresse/ui/slots/SearchAddress.slot';
import { Geolocate } from '@/features/cartographie/abilities/se-geolocaliser/ui/slots/Geolocate.slot';
import { isIframeMode } from '@/features/integration/abilities/integrer-la-cartographie/domain/integration-mode';
import { BesoinsFilters } from '@/features/lieux-inclusion-numerique/abilities/filtrer-les-lieux/ui/slots/BesoinsFilters.slot';
import { DisponibiliteFilters } from '@/features/lieux-inclusion-numerique/abilities/filtrer-les-lieux/ui/slots/DisponibiliteFilters.slot';
import { DispositifsFilters } from '@/features/lieux-inclusion-numerique/abilities/filtrer-les-lieux/ui/slots/DispositifsFilters.slot';
import { PublicCibleFilters } from '@/features/lieux-inclusion-numerique/abilities/filtrer-les-lieux/ui/slots/PublicCibleFilters.slot';
import { TerritoiresPrioritairesFilters } from '@/features/lieux-inclusion-numerique/abilities/filtrer-les-lieux/ui/slots/TerritoiresPrioritairesFilters.slot';
import { getSources } from '@/libraries/lieux-cache';
import {
  defaultSkipLinks,
  Footer,
  FooterLegal,
  footerId,
  SkipLinksProvider,
  skipLinksId,
  skipLinksWithoutFooter
} from '@/libraries/ui/blocks';
import { RepubliqueFrancaiseLogo } from '@/libraries/ui/logos';
import { ExternalLink } from '@/libraries/ui/primitives';
import { MapPositionProvider } from './map-position.provider';
import { metadata as appMetadata } from './metadata';

export const metadata: Metadata = appMetadata;

export default layoutBuilder()
  .use(withSearchParamsFromHeaders((raw) => ({ iframe: isIframeMode(raw) })))
  .render(async ({ searchParams }, { children }) => {
    const sources = await getSources();

    return (
      <div className='contents' data-police-du-site={searchParams.iframe ? undefined : ''}>
        <div className='h-dvh flex flex-col'>
          <div id={skipLinksId} />
          <Navbar
            dansUneIframe={searchParams.iframe}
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
                <DisponibiliteFilters sources={sources} />
                <DispositifsFilters />
                <TerritoiresPrioritairesFilters />
              </>
            }
          />
          <SkipLinksProvider links={searchParams.iframe ? skipLinksWithoutFooter : defaultSkipLinks}>
            <MapPositionProvider>{children}</MapPositionProvider>
          </SkipLinksProvider>
        </div>
        {!searchParams.iframe && (
          <div className='border-t-2 border-solid border-primary text-neutral' id={footerId}>
            <Footer>
              <div className='flex items-center justify-between gap-12 w-full'>
                <RepubliqueFrancaiseLogo />
                <p className='md:w-128 text-base-content'>
                  Vous souhaitez apparaître sur la cartographie ? il vous suffit de renseigner vos données sur{' '}
                  <ExternalLink
                    target='_blank'
                    title='La Coop de la médiation numérique (nouvel onglet)'
                    href='https://coop-numerique.anct.gouv.fr'
                  >
                    La Coop de la médiation numérique
                  </ExternalLink>
                  .
                </p>
              </div>
            </Footer>
            <FooterLegal accessibility='Non' className='border-t border-solid border-base-400'>
              <ThemeChanger />
            </FooterLegal>
          </div>
        )}
      </div>
    );
  });
