import { sharedAcrossBundles } from '@/libraries/nextjs/shared-across-bundles';
import type { EnregistrerLeSuivi, LireLeSuivi, SuiviDUneDemande } from '../../domain/ports';

const suivis = (): Map<string, SuiviDUneDemande> =>
  sharedAcrossBundles<Map<string, SuiviDUneDemande>>('cartographie.integration-request-throttle', () => new Map());

export const lireLeSuivi: LireLeSuivi = (cle) => suivis().get(cle);

export const enregistrerLeSuivi: EnregistrerLeSuivi = (cle, suivi) => {
  suivis().set(cle, suivi);
};
