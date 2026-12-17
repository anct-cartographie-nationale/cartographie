import { personnalisationValidation } from '../../../../action/personnalisation.validation';
import type { IntegrationUsage, Sortie } from '../../../../domain/integration-request';
import { contrastColor } from '../../domain/contrast-color';
import type { Territoire } from '../../domain/territoire';

type Personnalisation = Extract<IntegrationUsage, { sortie: 'web-component' }>['personnalisation'];

export const qrCodeFileName = ({ path }: Pick<Territoire, 'path'>): string =>
  `qr-code-${path.split('/').filter(Boolean).join('-')}.png`;

export const defaultTitre = ({ nom }: Pick<Territoire, 'nom'>): string => `Lieux d'inclusion numérique - ${nom}`;

export const personnalisation = ({
  territoire,
  appName,
  logoUrl,
  hasCustomColor,
  colorPrimary
}: {
  territoire: Pick<Territoire, 'nom'>;
  appName: string;
  logoUrl: string;
  hasCustomColor: boolean;
  colorPrimary: string;
}): Personnalisation => ({
  titre: appName || defaultTitre(territoire),
  logoUrl,
  ...(hasCustomColor ? { couleurPrincipale: colorPrimary } : {})
});

type ErreursDePersonnalisation = { titre: string | undefined; logoUrl: string | undefined };

export const erreursDePersonnalisation = (saisie: Personnalisation): ErreursDePersonnalisation => {
  const issues = personnalisationValidation.safeParse(saisie).error?.issues ?? [];
  const erreurDe = (champ: keyof ErreursDePersonnalisation) => issues.find(({ path }) => path[0] === champ)?.message;
  return { titre: erreurDe('titre'), logoUrl: erreurDe('logoUrl') };
};

export const webComponentColors = ({
  couleurPrincipale
}: Personnalisation): { colorPrimary?: string; colorPrimaryContent?: string } =>
  couleurPrincipale == null ? {} : { colorPrimary: couleurPrincipale, colorPrimaryContent: contrastColor(couleurPrincipale) };

type Codes = { lien: string; iframeHtml: string; webComponentHtml: string; personnalisation: Personnalisation };

export const integrationUsage = (
  sortie: Sortie,
  { lien, iframeHtml, webComponentHtml, personnalisation }: Codes
): IntegrationUsage => {
  const usages: Record<Sortie, IntegrationUsage> = {
    lien: { sortie: 'lien', lien },
    'qr-code': { sortie: 'qr-code', lien },
    iframe: { sortie: 'iframe', lien, code: iframeHtml },
    'web-component': { sortie: 'web-component', lien, code: webComponentHtml, personnalisation }
  };
  return usages[sortie];
};
