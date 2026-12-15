import type { IntegrationRequest } from '../../../domain/integration-request';

const MILLISECONDES_PAR_SECONDE = 1000;

const THROTTLE_WINDOW_MS = 60 * 60 * MILLISECONDES_PAR_SECONDE;

export type ThrottleEntry = {
  sentAt: Date;
  sentFingerprint: string;
  pending?: IntegrationRequest;
};

export type ThrottleDecision =
  | { dispatch: 'now'; entry: ThrottleEntry }
  | { dispatch: 'later'; entry: ThrottleEntry; at: Date }
  | { dispatch: 'none'; entry: ThrottleEntry };

export const endOfWindow = ({ sentAt }: Pick<ThrottleEntry, 'sentAt'>): Date => new Date(sentAt.getTime() + THROTTLE_WINDOW_MS);

const fingerprint = (request: IntegrationRequest): string => JSON.stringify(request);

export const throttleKey = ({ email, territoire }: IntegrationRequest): string =>
  `${email.toLowerCase()}|${territoire.type}:${territoire.code}`;

export const receiveRequest = (entry: ThrottleEntry | undefined, request: IntegrationRequest, now: Date): ThrottleDecision => {
  if (entry == null || now >= endOfWindow(entry)) {
    return { dispatch: 'now', entry: { sentAt: now, sentFingerprint: fingerprint(request) } };
  }
  if (fingerprint(request) === entry.sentFingerprint) {
    return { dispatch: 'none', entry: { sentAt: entry.sentAt, sentFingerprint: entry.sentFingerprint } };
  }
  return {
    dispatch: entry.pending == null ? 'later' : 'none',
    entry: { ...entry, pending: request },
    at: endOfWindow(entry)
  };
};

export const flushPending = (entry: ThrottleEntry, now: Date): { entry: ThrottleEntry; request: IntegrationRequest | null } =>
  entry.pending == null
    ? { entry, request: null }
    : { entry: { sentAt: now, sentFingerprint: fingerprint(entry.pending) }, request: entry.pending };
