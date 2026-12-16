import { describe, expect, it } from 'vitest';
import { CodeDeTerritoire } from '../../../domain/code-de-territoire';
import { Courriel } from '../../../domain/courriel';
import type { IntegrationRequest } from '../../../domain/integration-request';
import { endOfWindow, flushPending, receiveRequest, type ThrottleEntry, throttleKey } from './integration-request-throttle';

const request: IntegrationRequest = {
  email: Courriel('marie@example.fr'),
  territoire: { type: 'departement', code: CodeDeTerritoire('29'), nom: 'Finistère' },
  vue: 'filtree',
  sortie: 'lien',
  lien: 'https://carto.test/bretagne/finistere'
};

const changed: IntegrationRequest = { ...request, sortie: 'qr-code' };

const latest: IntegrationRequest = { ...request, sortie: 'iframe', code: '<iframe></iframe>' };

const ENVOI = new Date('2026-12-14T10:00:00.000Z');

const PENDANT_L_HEURE = new Date('2026-12-14T10:20:00.000Z');

const FIN_DE_L_HEURE = new Date('2026-12-14T11:00:00.000Z');

const SENT: ThrottleEntry = { sentAt: ENVOI, sentFingerprint: JSON.stringify(request) };

describe('throttleKey', () => {
  it('should differ when the territory changes', () => {
    const otherTerritoire: IntegrationRequest = {
      ...request,
      territoire: { type: 'departement', code: CodeDeTerritoire('22'), nom: 'Côtes-d’Armor' }
    };

    expect(throttleKey(otherTerritoire)).not.toBe(throttleKey(request));
  });

  it('should differ between two kinds of territory sharing a code', () => {
    const otherType: IntegrationRequest = {
      ...request,
      territoire: { type: 'region', code: CodeDeTerritoire('29'), nom: 'Autre' }
    };

    expect(throttleKey(otherType)).not.toBe(throttleKey(request));
  });

  it('should stay the same when only the output changes', () => {
    expect(throttleKey(changed)).toBe(throttleKey(request));
  });

  it('should ignore the case of the email', () => {
    expect(throttleKey({ ...request, email: Courriel('Marie@Example.fr') })).toBe(throttleKey(request));
  });

  it('should key on the lowercased email and the territory', () => {
    expect(throttleKey({ ...request, email: Courriel('Marie@Example.fr') })).toBe('marie@example.fr|departement:29');
  });
});

describe('integration request throttle', () => {
  it('should dispatch the first request immediately', () => {
    expect(receiveRequest(undefined, request, ENVOI)).toStrictEqual({ dispatch: 'now', entry: SENT });
  });

  it('should dispatch immediately again once the window has elapsed', () => {
    expect(receiveRequest(SENT, changed, FIN_DE_L_HEURE)).toStrictEqual({
      dispatch: 'now',
      entry: { sentAt: FIN_DE_L_HEURE, sentFingerprint: JSON.stringify(changed) }
    });
  });

  it('should ignore an identical request inside the window', () => {
    expect(receiveRequest(SENT, request, PENDANT_L_HEURE)).toStrictEqual({ dispatch: 'none', entry: SENT });
  });

  it('should schedule a changed request at the end of the window', () => {
    expect(receiveRequest(SENT, changed, PENDANT_L_HEURE)).toStrictEqual({
      dispatch: 'later',
      entry: { ...SENT, pending: changed },
      at: FIN_DE_L_HEURE
    });
  });

  it('should replace the pending request without scheduling twice', () => {
    expect(receiveRequest({ ...SENT, pending: changed }, latest, PENDANT_L_HEURE)).toMatchObject({
      dispatch: 'none',
      entry: { ...SENT, pending: latest }
    });
  });

  it('should ignore a request identical to the one already sent even when another is pending', () => {
    expect(receiveRequest({ ...SENT, pending: changed }, request, PENDANT_L_HEURE)).toStrictEqual({
      dispatch: 'none',
      entry: SENT
    });
  });

  it('should flush the pending request and open a new window', () => {
    expect(flushPending({ ...SENT, pending: changed }, FIN_DE_L_HEURE)).toStrictEqual({
      entry: { sentAt: FIN_DE_L_HEURE, sentFingerprint: JSON.stringify(changed) },
      request: changed
    });
  });

  it('should flush nothing when no request is pending', () => {
    expect(flushPending(SENT, PENDANT_L_HEURE)).toStrictEqual({ entry: SENT, request: null });
  });

  it('should last one hour', () => {
    expect(endOfWindow(SENT)).toStrictEqual(FIN_DE_L_HEURE);
  });
});
