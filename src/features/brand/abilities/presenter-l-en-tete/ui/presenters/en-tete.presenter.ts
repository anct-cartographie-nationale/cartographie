import { hrefWithSearchParams } from '@/libraries/nextjs';
import type { NavbarConfig } from '../../action/navbar-config.key';

type Identite = {
  nom: string | undefined;
  logo: string | undefined;
  accueil: string;
  affichee: boolean;
};

export const identiteDeLEnTete = ({ appName, logoUrl, homeUrl }: NavbarConfig): Identite => ({
  nom: appName,
  logo: logoUrl,
  accueil: homeUrl ?? '/',
  affichee: Boolean(logoUrl) || Boolean(appName)
});

export const enTeteDansUneIframe = (configuration: NavbarConfig): NavbarConfig => ({
  ...configuration,
  appName: undefined,
  logoUrl: undefined,
  integrationUrl: undefined
});

export const retourALAccueil = (accueil: string, searchParams: URLSearchParams): string =>
  hrefWithSearchParams(accueil)(searchParams, ['page']);
