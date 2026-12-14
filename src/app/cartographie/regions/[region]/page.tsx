import { pageBuilder } from '@/configuration/nextjs';
import { withLegacyRegion } from '@/features/cartographie/middlewares/page';

export default pageBuilder()
  .use(withLegacyRegion())
  .redirectTo(({ region }) => `/${region.slug}`);
