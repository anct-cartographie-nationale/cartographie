import { withFetch, withMap } from '@arckit/nextjs/page';
import { withParams, withRequired, withSearchParams } from '@arckit/nextjs/page/middlewares';
import { pageBuilder } from '@/configuration/nextjs';
import { fetchLieuDetails } from '@/features/lieux-inclusion-numerique/abilities/consulter-la-fiche-d-un-lieu/implementations/lieux-cache/fetch-lieu-details.query';
import {
  departementMatchingCode,
  departements,
  getDepartementCodeFromInsee,
  regionMatchingDepartement,
  regions
} from '@/libraries/collectivites';
import { hrefWithSearchParams } from '@/libraries/nextjs';

export default pageBuilder()
  .use(withParams('id'), withSearchParams())
  .use(
    withFetch('lieu', ({ id }) => fetchLieuDetails(id), {
      cache: { cacheKey: ({ id }) => ['lieu-redirect', id], revalidate: false, tags: ['lieux'] }
    })
  )
  .use(withRequired('lieu'))
  .use(withMap('code', ({ lieu }) => getDepartementCodeFromInsee(lieu.adresse.code_insee)))
  .use(
    withMap('departement', ({ code }) => departements.find(departementMatchingCode(code))),
    withMap('region', ({ code }) => regions.find(regionMatchingDepartement({ code })))
  )
  .use(withRequired('departement', 'region'))
  .redirectTo(({ lieu, departement, region, urlSearchParams }) =>
    hrefWithSearchParams(`/${region.slug}/${departement.slug}/lieux/${encodeURIComponent(lieu.id)}`)(urlSearchParams)
  );
