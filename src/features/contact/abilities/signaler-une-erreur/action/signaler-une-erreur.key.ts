import type { ServerActionResult } from '@arckit/nextjs/action';
import { keyFor } from 'piqure';

export const SIGNALER_UNE_ERREUR_ACTION =
  keyFor<(input?: unknown) => Promise<ServerActionResult<void>>>('signaler-une-erreur-action');
