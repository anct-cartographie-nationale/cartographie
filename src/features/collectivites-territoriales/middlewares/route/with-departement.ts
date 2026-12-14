import { NextResponse } from 'next/server';
import {
  type Departement,
  departementMatchingSlug,
  departements,
  regionMatchingDepartement,
  regionMatchingSlug,
  regions
} from '@/libraries/collectivites';

type ParamsContext = { params: Record<string, string> };

const isOutsideRegion = (departement: Departement, regionSlug: string | undefined): boolean => {
  const region = regionSlug === undefined ? undefined : regions.find(regionMatchingSlug(regionSlug));
  return region !== undefined && !regionMatchingDepartement(departement)(region);
};

const departementOrError = (
  slug: string | undefined,
  regionSlug: string | undefined
): { ctx: { departement: Departement } } | NextResponse => {
  if (slug === undefined) {
    return NextResponse.json({ error: 'Departement slug is required' }, { status: 400 });
  }

  const departement: Departement | undefined = departements.find(departementMatchingSlug(slug));

  if (!departement) {
    return NextResponse.json({ error: 'Departement not found' }, { status: 404 });
  }

  if (isOutsideRegion(departement, regionSlug)) {
    return NextResponse.json({ error: 'Departement not in region' }, { status: 404 });
  }

  return { ctx: { departement } };
};

export const withDepartement =
  (slugKey = 'departement', regionSlugKey = 'region') =>
  <TContext extends ParamsContext>(ctx: TContext): Promise<{ ctx: { departement: Departement } } | NextResponse> =>
    Promise.resolve(departementOrError(ctx.params[slugKey], ctx.params[regionSlugKey]));
