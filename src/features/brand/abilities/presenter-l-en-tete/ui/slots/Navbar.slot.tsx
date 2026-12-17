'use client';

import { CollapseController } from '@arckit/daisyui/headless';
import { Button, ButtonLink } from '@arckit/daisyui/primitives';
import type { ReactNode } from 'react';
import { Suspense } from 'react';
import { RiCodeBlock, RiMenuLine, RiQuestionFill } from 'react-icons/ri';
import { TrackerAction, TrackerCategory, trackEvent } from '@/configuration/telemetry/event-tracker';
import { inject } from '@/libraries/injection';
import { useSearchParams } from '@/libraries/nextjs/shim';
import { Link } from '@/libraries/ui/primitives';
import { cn } from '@/libraries/utils';
import { CONTACT_ACTION } from '../../action/contact-action.key';
import { NAVBAR_CONFIG } from '../../action/navbar-config.key';
import { identiteDeLEnTete, retourALAccueil } from '../presenters/en-tete.presenter';

type NavbarProps = {
  searchSlot?: ReactNode;
  filtersSlot?: ReactNode;
};

const HomeLink = ({
  homeUrl,
  logoUrl,
  appName
}: {
  homeUrl: string;
  logoUrl: string | undefined;
  appName: string | undefined;
}) => {
  const urlSearchParams = useSearchParams();
  const searchParams = new URLSearchParams(urlSearchParams);

  return (
    <Link
      href={retourALAccueil(homeUrl, searchParams)}
      title="Retour à l'accueil"
      className='font-bold text-base/5 md:text-xl text-base-title flex items-center gap-2 grow basis-0 min-w-min max-w-max'
      kind='link-hover'
    >
      {logoUrl && <img src={logoUrl} alt='' width={40} height={40} className='bg-primary-subtle rounded-lg shrink-0' />}
      {appName}
    </Link>
  );
};

const HomeLinkFallback = ({
  homeUrl,
  logoUrl,
  appName
}: {
  homeUrl: string;
  logoUrl: string | undefined;
  appName: string | undefined;
}) => (
  <Link
    href={homeUrl}
    title="Retour à l'accueil"
    className='font-bold text-base/5 md:text-xl text-base-title flex items-center gap-2 grow basis-0 min-w-min max-w-max'
    kind='link-hover'
  >
    {logoUrl && <img src={logoUrl} alt='' width={32} height={32} className='h-8 shrink-0' />}
    {appName}
  </Link>
);

const LienDIntegration = ({ href, className }: { href: string; className: string }) => (
  <ButtonLink
    href={href}
    kind='btn-link'
    className={cn('no-underline h-auto min-h-10 shrink', className)}
    onClick={() => trackEvent({ category: TrackerCategory.EMBED, action: TrackerAction.EMBED_MAP_CLICK })}
  >
    <RiCodeBlock size={16} className='shrink-0' />
    Intégrer la carte sur votre site
  </ButtonLink>
);

export const Navbar = ({ searchSlot, filtersSlot }: NavbarProps) => {
  const config = inject(NAVBAR_CONFIG);
  const { helpUrl, helpLabel, integrationUrl } = config;
  const { nom, logo, accueil, affichee } = identiteDeLEnTete(config);
  const ContactAction = inject(CONTACT_ACTION);

  return (
    <CollapseController>
      {({ toggle, collapsible }) => (
        <div className='px-8 py-4 shadow z-1'>
          <div className='flex flex-wrap items-center gap-2 justify-between'>
            {affichee && (
              <Suspense fallback={<HomeLinkFallback homeUrl={accueil} logoUrl={logo} appName={nom} />}>
                <HomeLink homeUrl={accueil} logoUrl={logo} appName={nom} />
              </Suspense>
            )}
            <div className='contents sm:flex'>
              {helpUrl ? (
                <ButtonLink href={helpUrl} kind='btn-link' className='no-underline px-2 md:px-4'>
                  <RiQuestionFill size={16} />
                  {helpLabel ?? 'Aide'}
                </ButtonLink>
              ) : (
                <ContactAction kind='btn-link' className='no-underline px-2 md:px-4'>
                  <RiQuestionFill size={16} />
                  {helpLabel ?? 'Aide'}
                </ContactAction>
              )}
              {filtersSlot && (
                <Button kind='btn-link' className='px-2 sm:order-last lg:hidden' {...toggle}>
                  <RiMenuLine size={24} aria-hidden={true} />
                </Button>
              )}
              {integrationUrl && <LienDIntegration href={integrationUrl} className={filtersSlot ? 'max-md:hidden' : ''} />}
            </div>
          </div>
          <div className='mt-3 flex gap-2 flex-col 2xl:flex-row justify-between'>
            {searchSlot && <div>{searchSlot}</div>}
            {filtersSlot && (
              <div
                {...collapsible({
                  className: 'collapse lg:collapse-open w-fit'
                })}
              >
                <div className='collapse-content py-1! pl-0! pr-1!'>
                  <Suspense fallback={<div>Chargement...</div>}>{filtersSlot}</Suspense>
                  {integrationUrl && <LienDIntegration href={integrationUrl} className='md:hidden' />}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </CollapseController>
  );
};
