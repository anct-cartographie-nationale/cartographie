import { pageBuilder } from '@/configuration/nextjs';
import { withLegacyId } from '@/features/cartographie/middlewares/page';

export default pageBuilder()
  .use(withLegacyId())
  .redirectTo(({ id }) => `/lieux/${id}`);
