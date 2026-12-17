import { skipToken, useQuery } from '@tanstack/react-query';
import { useParams, useSearch } from '@tanstack/react-router';
import type { FC } from 'react';
import { FicheLieuPage } from '@/features/lieux-inclusion-numerique/abilities/consulter-la-fiche-d-un-lieu/ui/pages/FicheLieuPage';
import {
  type Departement,
  departementMatchingSlug,
  departements,
  type Region,
  regionMatchingSlug,
  regions
} from '@/libraries/collectivites';
import { inject } from '@/libraries/injection';
import { hrefWithSearchParams } from '@/libraries/nextjs';
import { useBreadcrumbItems } from '../breadcrumb/use-breadcrumb-items';
import { CARTOGRAPHIE_API, SITE_URL } from '../injection';
import { MessageDErreur, MessageDeChargement } from '../messages';

export const Page: FC = () => {
  const api = inject(CARTOGRAPHIE_API);
  const { region: regionSlug, departement: departementSlug, id } = useParams({ from: '/$region/$departement/lieux/$id' });
  const search: Record<string, string> = useSearch({ from: '/$region/$departement/lieux/$id' });

  const searchParams = new URLSearchParams(search);

  const region: Region | undefined = regions.find(regionMatchingSlug(regionSlug));
  const departement: Departement | undefined = departements.find(departementMatchingSlug(departementSlug));

  const {
    data: lieu,
    isLoading,
    error
  } = useQuery({
    queryKey: ['lieu', id],
    queryFn: id ? () => api.fetchLieu(id) : skipToken
  });

  const breadcrumbsItems = useBreadcrumbItems([
    { label: 'France', href: hrefWithSearchParams('/')(searchParams, ['page']) },
    { label: region?.nom ?? '', href: hrefWithSearchParams(`/${region?.slug}`)(searchParams, ['page']) },
    {
      label: departement?.nom ?? '',
      href: hrefWithSearchParams(`/${region?.slug}/${departement?.slug}`)(searchParams, ['page'])
    },
    { label: lieu?.adresse.split(', ')[1] ?? lieu?.adresse ?? '' }
  ]);

  if (!(region && departement)) {
    return <MessageDErreur>Page non trouvée</MessageDErreur>;
  }
  if (isLoading) {
    return <MessageDeChargement />;
  }
  if (error || !lieu) {
    return <MessageDErreur>Lieu non trouvé</MessageDErreur>;
  }

  const siteUrl = inject(SITE_URL);
  const lieuPath = `/${region.slug}/${departement.slug}/lieux/${encodeURIComponent(id)}`;
  const lieuUrl = siteUrl ? `${siteUrl}${lieuPath}` : lieuPath;

  return (
    <FicheLieuPage
      maintenant={new Date()}
      lieu={lieu}
      breadcrumbsItems={breadcrumbsItems}
      listHref={hrefWithSearchParams(`/${region.slug}/${departement.slug}`)(searchParams, ['page'])}
      lieuUrl={lieuUrl}
    />
  );
};
