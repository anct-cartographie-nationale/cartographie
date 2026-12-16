import type { CodeDeTerritoire } from './code-de-territoire';
import type { Courriel } from './courriel';

export const SORTIES = ['lien', 'qr-code', 'iframe', 'web-component'] as const;

export const VUES = ['filtree', 'centree'] as const;

export const TERRITOIRES_ADMINISTRATIFS = ['region', 'departement', 'commune'] as const;

export type Sortie = (typeof SORTIES)[number];

export type Vue = (typeof VUES)[number];

type TerritoireIntegre =
  | { readonly type: (typeof TERRITOIRES_ADMINISTRATIFS)[number]; readonly code: CodeDeTerritoire; readonly nom: string }
  | { readonly type: 'epci'; readonly code: CodeDeTerritoire; readonly nom: string; readonly nombreCommunes: number };

type Personnalisation = {
  readonly titre: string;
  readonly logoUrl: string;
  readonly couleurPrincipale?: string | undefined;
};

export type IntegrationUsage =
  | { readonly sortie: 'lien' | 'qr-code'; readonly lien: string }
  | { readonly sortie: 'iframe'; readonly lien: string; readonly code: string }
  | {
      readonly sortie: 'web-component';
      readonly lien: string;
      readonly code: string;
      readonly personnalisation: Personnalisation;
    };

export type IntegrationRequest = IntegrationUsage & {
  readonly email: Courriel;
  readonly territoire: TerritoireIntegre;
  readonly vue: Vue;
};
