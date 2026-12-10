import { pageBuilder } from '@/configuration/nextjs';
import { withLegacyDepartementOnly } from '@/features/cartographie/middlewares/page';

export default pageBuilder()
  .use(withLegacyDepartementOnly())
  .redirectTo(({ region, departement }) => `/${region.slug}/${departement.slug}`);
