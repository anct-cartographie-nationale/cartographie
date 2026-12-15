import type { ServerActionResult } from '@arckit/nextjs/action';
import { keyFor } from 'piqure';

export const ENVOYER_UN_MESSAGE_ACTION =
  keyFor<(input?: unknown) => Promise<ServerActionResult<void>>>('envoyer-un-message-action');
