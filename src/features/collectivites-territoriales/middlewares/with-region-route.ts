import { NextResponse } from 'next/server';
import { type Region, regionMatchingSlug, regions } from '@/libraries/collectivites';

type ParamsContext = { params: Record<string, string> };

const regionOrError = (slug: string | undefined): { ctx: { region: Region } } | NextResponse => {
  if (slug === undefined) {
    return NextResponse.json({ error: 'Region slug is required' }, { status: 400 });
  }

  const region: Region | undefined = regions.find(regionMatchingSlug(slug));

  if (!region) {
    return NextResponse.json({ error: 'Region not found' }, { status: 404 });
  }

  return { ctx: { region } };
};

export const withRegionRoute =
  (slugKey = 'region') =>
  <TContext extends ParamsContext>(ctx: TContext): Promise<{ ctx: { region: Region } } | NextResponse> =>
    Promise.resolve(regionOrError(ctx.params[slugKey]));
