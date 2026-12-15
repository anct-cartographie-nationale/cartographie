import { pageBuilder } from '@/configuration/nextjs';
import { withLegacyDepartement } from '@/features/cartographie/middlewares/with-legacy-departement';
import { withLegacyRegion } from '@/features/cartographie/middlewares/with-legacy-region';

export default pageBuilder()
  .use(withLegacyRegion())
  .use(withLegacyDepartement())
  .redirectTo(({ region, departement }) => `/${region.slug}/${departement.slug}`);
