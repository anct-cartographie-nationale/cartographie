import { sharedAcrossBundles } from '@/libraries/nextjs/shared-across-bundles';
import type { SuivisDesDemandes } from '../../domain/ports';

export const suivisDesDemandes = (): SuivisDesDemandes =>
  sharedAcrossBundles<SuivisDesDemandes>('cartographie.integration-request-throttle', () => new Map());
