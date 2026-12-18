import type { ReactNode } from 'react';
import { ExternalLink } from '@/libraries/ui/primitives/ExternalLink';
import { FooterLinks } from './FooterLinks';

type Accessibilite = 'Non' | 'Partiellement' | 'Totalement';

const liensLegaux = (accessibility: Accessibilite) => [
  { href: '/plan-du-site', libelle: 'Plan du site' },
  { href: '/accessibilite', libelle: `Accessibilité : ${accessibility} conforme` },
  { href: '/mentions-legales', libelle: 'Mentions légales' },
  { href: '/donnees-personnelles', libelle: 'Données personnelles' },
  { href: '/gestion-des-cookies', libelle: 'Gestion des cookies' }
];

export const FooterLegal = ({
  accessibility,
  nouvelOnglet = false,
  children,
  className
}: {
  accessibility: Accessibilite;
  nouvelOnglet?: boolean;
  children?: ReactNode;
  className?: string;
}) => {
  const liens = liensLegaux(accessibility);

  return (
    <div className={className}>
      <footer className='footer sm:footer-horizontal container mx-auto items-center px-6 py-3'>
        <nav className='flex flex-row flex-wrap gap-4 text-xs items-center' aria-label='Informations légales'>
          {nouvelOnglet ? (
            liens.map(({ href, libelle }) => (
              <ExternalLink key={href} kind='link-hover' href={href} target='_blank' title={`${libelle} (nouvel onglet)`}>
                {libelle}
              </ExternalLink>
            ))
          ) : (
            <FooterLinks links={liens.map(({ href, libelle }) => ({ key: href, linkProps: { href, children: libelle } }))} />
          )}
          {children}
        </nav>
      </footer>
    </div>
  );
};
