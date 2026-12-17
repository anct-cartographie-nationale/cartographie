import type { ServerActionResult } from '@arckit/nextjs/action';

type SignalerUnEnvoiPerdu = (erreur: Error) => void;

const enErreur = (erreur: unknown): Error => (erreur instanceof Error ? erreur : new Error(String(erreur)));

export const actionSansRejet =
  (signaler: SignalerUnEnvoiPerdu) =>
  <TInput, TData, TError extends string>(action: (input: TInput) => Promise<ServerActionResult<TData, TError>>) =>
  (input: TInput): Promise<ServerActionResult<TData, TError | 'internal-error'>> =>
    action(input).catch((erreur: unknown) => {
      signaler(enErreur(erreur));
      return { success: false, error: 'internal-error' };
    });
