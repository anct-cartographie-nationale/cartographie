import { layoutBuilder } from '@arckit/nextjs/layout';
import { withDepartement } from '@/features/collectivites-territoriales/middlewares/with-departement';

export default layoutBuilder()
  .use(withDepartement())
  .render(async (_ctx, { children }) => children);
