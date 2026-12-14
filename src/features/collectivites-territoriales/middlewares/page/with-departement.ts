import type { PageProps } from '@arckit/nextjs/page';
import { notFound } from 'next/navigation';
import {
  type Departement,
  departementMatchingSlug,
  departements,
  regionMatchingDepartement,
  regionMatchingSlug,
  regions
} from '@/libraries/collectivites';

export const withDepartement =
  (slugKey = 'departement', regionSlugKey = 'region') =>
  async <TContext extends object>(_ctx: TContext, props: PageProps): Promise<{ ctx: { departement: Departement } }> => {
    const params = await props.params;
    const slug = params[slugKey];

    if (slug === undefined) {
      return notFound();
    }

    const departement: Departement | undefined = departements.find(departementMatchingSlug(slug));

    if (!departement) {
      return notFound();
    }

    const regionSlug = params[regionSlugKey];
    if (regionSlug !== undefined) {
      const region = regions.find(regionMatchingSlug(regionSlug));
      if (region && !regionMatchingDepartement(departement)(region)) {
        return notFound();
      }
    }

    return { ctx: { departement } };
  };
