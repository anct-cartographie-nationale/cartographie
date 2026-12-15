import type { ServerActionResult } from '@arckit/nextjs/action';
import { keyFor } from 'piqure';

export const SEND_LIEU_ERROR_REPORT_ACTION =
  keyFor<(input?: unknown) => Promise<ServerActionResult<void>>>('send-lieu-error-report-action');
