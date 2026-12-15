import { pageBuilder } from '@/configuration/nextjs';
import { withLegacyDepartement } from '@/features/cartographie/middlewares/with-legacy-departement';
import { withLegacyId } from '@/features/cartographie/middlewares/with-legacy-id';
import { withLegacyRegion } from '@/features/cartographie/middlewares/with-legacy-region';

export default pageBuilder()
  .use(withLegacyRegion())
  .use(withLegacyDepartement())
  .use(withLegacyId())
  .redirectTo(({ region, departement, id }) => `/${region.slug}/${departement.slug}/lieux/${id}`);
