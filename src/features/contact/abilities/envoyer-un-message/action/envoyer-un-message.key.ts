import type { ServerActionResult } from '@arckit/nextjs/action';
import { keyFor } from 'piqure';

export type EchecDEnvoyerUnMessage = 'internal-error';

export const ENVOYER_UN_MESSAGE_ACTION =
  keyFor<(input?: unknown) => Promise<ServerActionResult<void, EchecDEnvoyerUnMessage>>>('envoyer-un-message-action');
