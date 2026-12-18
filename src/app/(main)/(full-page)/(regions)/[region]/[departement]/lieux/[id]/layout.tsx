import { type LayoutProps, layoutBuilder } from '@arckit/nextjs/layout';
import { notFound } from 'next/navigation';
import { withDepartement } from '@/features/collectivites-territoriales/middlewares/with-departement';
import { withRegion } from '@/features/collectivites-territoriales/middlewares/with-region';
import { fetchLieuDetails } from '@/features/lieux-inclusion-numerique/abilities/consulter-la-fiche-d-un-lieu/implementations/lieux-cache/fetch-lieu-details.query';

const lieuExiste = async ({ params }: LayoutProps): Promise<boolean> => {
  const { id } = await params;
  return id !== undefined && (await fetchLieuDetails(id)) !== undefined;
};

export default layoutBuilder()
  .use(withRegion(), withDepartement())
  .render(async (_ctx, props) => ((await lieuExiste(props)) ? props.children : notFound()));
