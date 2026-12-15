import { describe, expect, it } from 'vitest';
import { CodeDeTerritoire } from '../../../domain/code-de-territoire';
import type { IntegrationRequest, Sortie } from '../../../domain/integration-request';
import { integrationRequestSubject } from './integration-request-subject';

const territoire: IntegrationRequest['territoire'] = { type: 'departement', code: CodeDeTerritoire('29'), nom: 'Finistère' };

describe('integrationRequestSubject', () => {
  it('should describe a copied link', () => {
    expect(integrationRequestSubject({ sortie: 'lien', territoire })).toBe(
      '[Cartographie] Nouvelle intégration de la cartographie via un copier / coller - Finistère'
    );
  });

  it.each<Sortie>(['iframe', 'web-component'])('should describe a copied %s code', (sortie) => {
    expect(integrationRequestSubject({ sortie, territoire })).toBe(
      '[Cartographie] Nouvelle intégration de la cartographie via une intégration - Finistère'
    );
  });

  it('should describe a downloaded QR code', () => {
    expect(integrationRequestSubject({ sortie: 'qr-code', territoire })).toBe(
      '[Cartographie] Nouvelle intégration de la cartographie via le QR Code - Finistère'
    );
  });
});
