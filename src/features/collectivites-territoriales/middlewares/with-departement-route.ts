import { NextResponse } from 'next/server';
import { type Departement, departementMatchingSlug, departements } from '@/libraries/collectivites';
import { departementHorsDeLaRegion } from '../domain/departement-hors-de-la-region';

type ParamsContext = { params: Record<string, string> };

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

  if (departementHorsDeLaRegion(departement, regionSlug)) {
    return NextResponse.json({ error: 'Departement not in region' }, { status: 404 });
  }

  return { ctx: { departement } };
};

export const withDepartementRoute =
  (slugKey = 'departement', regionSlugKey = 'region') =>
  <TContext extends ParamsContext>(ctx: TContext): Promise<{ ctx: { departement: Departement } } | NextResponse> =>
    Promise.resolve(departementOrError(ctx.params[slugKey], ctx.params[regionSlugKey]));
