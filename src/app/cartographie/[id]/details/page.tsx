import { pageBuilder } from '@/configuration/nextjs';
import { withLegacyId } from '@/features/cartographie/middlewares/with-legacy-id';

export default pageBuilder()
  .use(withLegacyId())
  .redirectTo(({ id }) => `/lieux/${id}`);
