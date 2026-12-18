import type { PageProps } from '@arckit/nextjs/page';
import { notFound } from 'next/navigation';
import { type Departement, departementMatchingSlug, departements } from '@/libraries/collectivites';
import { departementHorsDeLaRegion } from '../domain/departement-hors-de-la-region';

export const withDepartement =
  (slugKey = 'departement', regionSlugKey = 'region') =>
  async <TContext extends object>(
    _ctx: TContext,
    props: Pick<PageProps, 'params'>
  ): Promise<{ ctx: { departement: Departement } }> => {
    const params = await props.params;
    const slug = params[slugKey];

    if (slug === undefined) {
      return notFound();
    }

    const departement: Departement | undefined = departements.find(departementMatchingSlug(slug));

    if (!departement) {
      return notFound();
    }

    return departementHorsDeLaRegion(departement, params[regionSlugKey]) ? notFound() : { ctx: { departement } };
  };
