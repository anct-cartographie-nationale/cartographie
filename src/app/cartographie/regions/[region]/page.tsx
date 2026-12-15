import { pageBuilder } from '@/configuration/nextjs';
import { withLegacyRegion } from '@/features/cartographie/middlewares/with-legacy-region';

export default pageBuilder()
  .use(withLegacyRegion())
  .redirectTo(({ region }) => `/${region.slug}`);
