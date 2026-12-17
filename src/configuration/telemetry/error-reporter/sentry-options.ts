import { clientEnv } from '@/env.client';
import { ENTETES_ADMIS, scrubEvent } from './scrub-event';

export const baseSentryOptions = {
  tracesSampleRate: 0,
  dataCollection: {
    userInfo: false,
    cookies: false,
    httpHeaders: { request: { allow: [...ENTETES_ADMIS] }, response: false },
    httpBodies: [],
    urlQueryParams: { deny: ['forwarded', '-ip', 'remote-', 'via', '-user'] },
    genAI: { inputs: false, outputs: false },
    databaseQueryData: false,
    stackFrameVariables: false,
    queues: false,
    graphQL: { document: false, variables: false }
  },
  beforeSend: scrubEvent,
  ...(clientEnv.NEXT_PUBLIC_SENTRY_ENVIRONMENT ? { environment: clientEnv.NEXT_PUBLIC_SENTRY_ENVIRONMENT } : {})
};
