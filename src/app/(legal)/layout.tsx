import { ThemeChanger, Toaster } from '@arckit/daisyui/blocks-client';
import type { ReactNode } from 'react';
import { marianne } from '@/configuration/nextjs/police-du-site';
import { Navbar } from '@/features/brand/abilities/presenter-l-en-tete/ui/slots/Navbar.slot';
import { contentId, Footer, FooterLegal, footerId, SkipLinksPortal, skipLinksId } from '@/libraries/ui/blocks';
import { RepubliqueFrancaiseLogo } from '@/libraries/ui/logos';
import { ExternalLink } from '@/libraries/ui/primitives';

const LegalLayout = ({ children }: { children: ReactNode }) => (
  <div className={`contents ${marianne.className}`}>
    <Toaster directionY='toast-top' directionX='toast-center' />
    <div id={skipLinksId} />
    <SkipLinksPortal />
    <Navbar />
    <main id={contentId} className='container mx-auto px-6 pt-8 pb-32 max-w-4xl'>
      <article className='wrap-break-word'>{children}</article>
    </main>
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
  </div>
);

export default LegalLayout;
