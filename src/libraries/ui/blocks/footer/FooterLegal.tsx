import type { ReactNode } from 'react';
import { FooterLinks } from './FooterLinks';

export const FooterLegal = ({
  accessibility,
  children,
  className
}: {
  accessibility: 'Non' | 'Partiellement' | 'Totalement';
  children?: ReactNode;
  className?: string;
}) => {
  const links = [
    { key: 'plan-du-site', linkProps: { href: '/plan-du-site', children: 'Plan du site' } },
    {
      key: 'accessibilite',
      linkProps: { href: '/accessibilite', children: `Accessibilité : ${accessibility} conforme` }
    },
    { key: 'mentions-legales', linkProps: { href: '/mentions-legales', children: 'Mentions légales' } },
    { key: 'donnees-personnelles', linkProps: { href: '/donnees-personnelles', children: 'Données personnelles' } },
    { key: 'gestion-des-cookies', linkProps: { href: '/gestion-des-cookies', children: 'Gestion des cookies' } }
  ];

  return (
    <div className={className}>
      <footer className='footer sm:footer-horizontal container mx-auto items-center px-6 py-3'>
        <nav className='flex flex-row flex-wrap gap-4 text-xs items-center' aria-label='Informations légales'>
          <FooterLinks links={links} />
          {children}
        </nav>
      </footer>
    </div>
  );
};
