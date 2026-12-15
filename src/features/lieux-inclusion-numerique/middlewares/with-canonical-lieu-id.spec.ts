import { describe, expect, it } from 'vitest';
import { type Departement, departements, type Region, regions } from '@/libraries/collectivites';
import { withCanonicalLieuId } from './with-canonical-lieu-id';

const props = { params: Promise.resolve({}), searchParams: Promise.resolve({}) };

const context = {
  region: regions.find(({ slug }) => slug === 'bretagne') as Region,
  departement: departements.find(({ slug }) => slug === 'finistere') as Departement,
  urlSearchParams: new URLSearchParams({ services: 'Aide aux démarches administratives' })
};

describe('withCanonicalLieuId', () => {
  it('should keep the page when the id is the canonical one', async () => {
    expect(
      await withCanonicalLieuId()({ ...context, id: 'Bibliot%C3%A8que_1', lieu: { id: 'Bibliotèque_1' } }, props)
    ).toStrictEqual({ ctx: {} });
  });

  it('should permanently redirect a legacy id to the canonical one', async () => {
    await expect(withCanonicalLieuId()({ ...context, id: '6403', lieu: { id: 'Bibliotèque_1' } }, props)).rejects.toMatchObject(
      {
        digest:
          'NEXT_REDIRECT;replace;/bretagne/finistere/lieux/Bibliot%C3%A8que_1?services=Aide+aux+d%C3%A9marches+administratives;308;'
      }
    );
  });
});
