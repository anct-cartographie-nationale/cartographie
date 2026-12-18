import type { ServerActionResult } from '@arckit/nextjs/action';

type Rechargement = {
  tenter: () => boolean;
  clore: () => void;
};

type Reactions = {
  signaler: (erreur: Error) => void;
  estUneActionInconnue: (erreur: unknown) => boolean;
  rechargement: Rechargement;
};

const enErreur = (erreur: unknown): Error => (erreur instanceof Error ? erreur : new Error(String(erreur)));

export const actionSansRejet =
  ({ signaler, estUneActionInconnue, rechargement }: Reactions) =>
  <TInput, TData, TError extends string>(action: (input: TInput) => Promise<ServerActionResult<TData, TError>>) =>
  (input: TInput): Promise<ServerActionResult<TData, TError | 'internal-error'>> =>
    action(input).then(
      (resultat) => {
        rechargement.clore();
        return resultat;
      },
      (erreur: unknown) => {
        if (!(estUneActionInconnue(erreur) && rechargement.tenter())) {
          signaler(enErreur(erreur));
        }
        return { success: false, error: 'internal-error' };
      }
    );
