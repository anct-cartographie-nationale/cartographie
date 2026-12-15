import type { ServerActionResult } from '@arckit/nextjs/action';
import { keyFor } from 'piqure';

export type EchecDeSignalerUneErreur = 'internal-error';

export const SIGNALER_UNE_ERREUR_ACTION =
  keyFor<(input?: unknown) => Promise<ServerActionResult<void, EchecDeSignalerUneErreur>>>('signaler-une-erreur-action');
