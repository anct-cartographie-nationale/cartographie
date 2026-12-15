import { describe, expect, it } from 'vitest';
import type { IntegrationRequest } from '../../../domain/integration-request';
import {
  flushPending,
  receiveRequest,
  THROTTLE_WINDOW_MS,
  type ThrottleEntry,
  throttleKey
} from './integration-request-throttle';

const request: IntegrationRequest = {
  email: 'marie@example.fr',
  territoire: { type: 'departement', code: '29', nom: 'Finistère' },
  vue: 'filtree',
  sortie: 'lien',
  lien: 'https://carto.test/bretagne/finistere'
};

const changed: IntegrationRequest = { ...request, sortie: 'qr-code' };

const latest: IntegrationRequest = { ...request, sortie: 'iframe', code: '<iframe></iframe>' };

const SENT: ThrottleEntry = { sentAt: 1000, sentFingerprint: JSON.stringify(request) };

describe('throttleKey', () => {
  it('should differ when the territory changes', () => {
    const otherTerritoire: IntegrationRequest = {
      ...request,
      territoire: { type: 'departement', code: '22', nom: 'Côtes-d’Armor' }
    };

    expect(throttleKey(otherTerritoire)).not.toBe(throttleKey(request));
  });

  it('should differ between two kinds of territory sharing a code', () => {
    const otherType: IntegrationRequest = { ...request, territoire: { type: 'region', code: '29', nom: 'Autre' } };

    expect(throttleKey(otherType)).not.toBe(throttleKey(request));
  });

  it('should stay the same when only the output changes', () => {
    expect(throttleKey(changed)).toBe(throttleKey(request));
  });

  it('should ignore the case of the email', () => {
    expect(throttleKey({ ...request, email: 'Marie@Example.fr' })).toBe(throttleKey(request));
  });

  it('should key on the lowercased email and the territory', () => {
    expect(throttleKey({ ...request, email: 'Marie@Example.fr' })).toBe('marie@example.fr|departement:29');
  });
});

describe('integration request throttle', () => {
  it('should dispatch the first request immediately', () => {
    expect(receiveRequest(undefined, request, 1000)).toStrictEqual({ dispatch: 'now', entry: SENT });
  });

  it('should dispatch immediately again once the window has elapsed', () => {
    expect(receiveRequest(SENT, changed, 1000 + THROTTLE_WINDOW_MS)).toStrictEqual({
      dispatch: 'now',
      entry: { sentAt: 1000 + THROTTLE_WINDOW_MS, sentFingerprint: JSON.stringify(changed) }
    });
  });

  it('should ignore an identical request inside the window', () => {
    expect(receiveRequest(SENT, request, 2000)).toStrictEqual({ dispatch: 'none', entry: SENT });
  });

  it('should schedule a changed request at the end of the window', () => {
    expect(receiveRequest(SENT, changed, 2000)).toStrictEqual({
      dispatch: 'later',
      entry: { ...SENT, pending: changed },
      at: 1000 + THROTTLE_WINDOW_MS
    });
  });

  it('should replace the pending request without scheduling twice', () => {
    expect(receiveRequest({ ...SENT, pending: changed }, latest, 3000)).toMatchObject({
      dispatch: 'none',
      entry: { ...SENT, pending: latest }
    });
  });

  it('should ignore a request identical to the one already sent even when another is pending', () => {
    expect(receiveRequest({ ...SENT, pending: changed }, request, 3000)).toStrictEqual({ dispatch: 'none', entry: SENT });
  });

  it('should flush the pending request and open a new window', () => {
    expect(flushPending({ ...SENT, pending: changed }, 1000 + THROTTLE_WINDOW_MS)).toStrictEqual({
      entry: { sentAt: 1000 + THROTTLE_WINDOW_MS, sentFingerprint: JSON.stringify(changed) },
      request: changed
    });
  });

  it('should flush nothing when no request is pending', () => {
    expect(flushPending(SENT, 2000)).toStrictEqual({ entry: SENT, request: null });
  });

  it('should last one hour', () => {
    expect(THROTTLE_WINDOW_MS).toBe(3_600_000);
  });
});
