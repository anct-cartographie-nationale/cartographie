import type { ServerActionResult } from '@arckit/nextjs/action';
import { keyFor } from 'piqure';

export type EchecDePrevenirLEquipe = 'internal-error';

export const PREVENIR_L_EQUIPE_ACTION =
  keyFor<(input?: unknown) => Promise<ServerActionResult<void, EchecDePrevenirLEquipe>>>('prevenir-l-equipe-action');
