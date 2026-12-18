import { layoutBuilder } from '@arckit/nextjs/layout';
import { withRegion } from '@/features/collectivites-territoriales/middlewares/with-region';

export default layoutBuilder()
  .use(withRegion())
  .render(async (_ctx, { children }) => children);
