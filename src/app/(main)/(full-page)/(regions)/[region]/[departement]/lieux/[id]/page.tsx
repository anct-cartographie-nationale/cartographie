import { withFetch, withMap } from '@arckit/nextjs/page';
import { withParams, withRequired, withSearchParams } from '@arckit/nextjs/page/middlewares';
import type { Metadata } from 'next';
import { signalerUneErreurAction } from '@/app/_actions/contact/signaler-une-erreur.action';
import { pageBuilder, withClientBinder } from '@/configuration/nextjs';
import { logger } from '@/configuration/telemetry/logger/server';
import { clientEnv } from '@/env.client';
import { appendCollectivites } from '@/features/collectivites-territoriales/abilities/rattacher-un-lieu-a-son-territoire/domain/append-collectivites';
import { withDepartement } from '@/features/collectivites-territoriales/middlewares/with-departement';
import { withRegion } from '@/features/collectivites-territoriales/middlewares/with-region';
import { SIGNALER_UNE_ERREUR_ACTION } from '@/features/contact/abilities/signaler-une-erreur/action/signaler-une-erreur.key';
import { EditLieuAction } from '@/features/contact/abilities/signaler-une-erreur/ui/slots/EditLieuAction.slot';
import { EDIT_LIEU_ACTION } from '@/features/lieux-inclusion-numerique/abilities/consulter-la-fiche-d-un-lieu/action/edit-lieu-action.key';
import { fetchLieuDetails } from '@/features/lieux-inclusion-numerique/abilities/consulter-la-fiche-d-un-lieu/implementations/lieux-cache/fetch-lieu-details.query';
import { FicheLieuPage } from '@/features/lieux-inclusion-numerique/abilities/consulter-la-fiche-d-un-lieu/ui/pages/FicheLieuPage';
import { withCanonicalLieuId } from '@/features/lieux-inclusion-numerique/middlewares/with-canonical-lieu-id';
import { toLieuDetails } from '@/libraries/inclusion-numerique-api/transfer/to-lieu-details';
import { getCacheStatus } from '@/libraries/lieux-cache';
import { hrefWithSearchParams } from '@/libraries/nextjs';
import { appPageTitle } from '@/libraries/utils';

type PageProps = {
  params: Promise<{ region: string; departement: string; id: string }>;
  searchParams?: Promise<{ page: string }>;
};

export const generateMetadata = async ({ params }: PageProps): Promise<Metadata> => {
  const { id } = await params;
  const lieu = await fetchLieuDetails(id);

  const status = getCacheStatus();
  logger.log({
    level: 'info',
    event: 'lieu-detail.render',
    attributes: {
      'lieu.id': decodeURIComponent(id),
      'lieu.found': lieu != null,
      'cache.instance_id': status.instanceId,
      'cache.pid': status.pid,
      'cache.built_at': status.storeBuiltAt ?? '',
      'cache.refreshed_at': status.lastRefreshedAt ?? '',
      'cache.build_count': status.buildCount,
      'cache.size': status.size ?? 0
    }
  });

  return {
    title: appPageTitle(clientEnv.NEXT_PUBLIC_APP_NAME)('Fiche du lieu', lieu?.nom ?? 'Lieu introuvable'),
    description: `Consultez la fiche du lieu de médiation numérique ${lieu?.nom ?? ''}.`
  };
};

const lieuUrlOf = (lieuPath: string): string => {
  const siteUrl = clientEnv.NEXT_PUBLIC_SITE_URL;
  return siteUrl ? `${siteUrl}${lieuPath}` : lieuPath;
};

export default pageBuilder()
  .use(
    withClientBinder(EDIT_LIEU_ACTION, EditLieuAction),
    withClientBinder(SIGNALER_UNE_ERREUR_ACTION, signalerUneErreurAction)
  )
  .use(withRegion(), withDepartement(), withParams('id'), withSearchParams())
  .use(
    withFetch('lieu', ({ id }) => fetchLieuDetails(id), {
      cache: { cacheKey: ({ id }) => ['lieu', id], revalidate: false, tags: ['lieux'] }
    })
  )
  .use(withRequired('lieu'))
  .use(withCanonicalLieuId())
  .use(withMap('maintenant', () => new Date()))
  .render(async ({ region, departement, lieu, urlSearchParams, maintenant }) => (
    <FicheLieuPage
      maintenant={maintenant}
      lieu={toLieuDetails(appendCollectivites(lieu))}
      breadcrumbsItems={[
        { label: 'France', href: hrefWithSearchParams('/')(urlSearchParams, ['page']) },
        { label: region.nom, href: hrefWithSearchParams(`/${region.slug}`)(urlSearchParams, ['page']) },
        {
          label: departement.nom,
          href: hrefWithSearchParams(`/${region.slug}/${departement.slug}`)(urlSearchParams, ['page'])
        },
        { label: `${lieu.adresse.code_postal} ${lieu.adresse.commune}` }
      ]}
      listHref={hrefWithSearchParams(`/${region.slug}/${departement.slug}`)(urlSearchParams, ['page'])}
      lieuUrl={lieuUrlOf(`/${region.slug}/${departement.slug}/lieux/${encodeURIComponent(lieu.id)}`)}
    />
  ));
