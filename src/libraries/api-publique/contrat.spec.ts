import { describe, expect, it } from 'vitest';
import { contrat } from './contrat';

describe('contrat OpenAPI de l’API publique', () => {
  it('est identique au contrat versionné', async () => {
    await expect(`${JSON.stringify(contrat, null, 2)}\n`).toMatchFileSnapshot('./openapi.json');
  });
});
