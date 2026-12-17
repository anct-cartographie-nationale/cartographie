import { TrackerAction, TrackerCategory, trackEvent } from '@/configuration/telemetry/event-tracker';
import type { Departement } from '@/libraries/collectivites';
import { type Region, regionMatchingDepartement } from '@/libraries/collectivites';
import { hrefWithSearchParams } from '@/libraries/nextjs';
import { Link, useSearchParams } from '@/libraries/nextjs/shim';
import { ClusterMarker } from '@/libraries/ui/map';
import { useTabulationDesMarqueurs } from '../hooks/use-tabulation-des-marqueurs';

export const DepartementsOnMap = ({
  regions,
  departements,
  selectedRegion
}: {
  regions: (Region & { nombreLieux: number })[];
  departements: (Departement & { nombreLieux: number })[];
  selectedRegion: Region | undefined;
}) => {
  const tabulation = useTabulationDesMarqueurs();
  const urlSearchParams = useSearchParams();
  const searchParams: URLSearchParams = new URLSearchParams(urlSearchParams);

  return departements.map(({ code, localisation, slug, nom, nombreLieux }) => (
    <ClusterMarker
      key={code}
      isMuted={!selectedRegion?.departements.includes(code)}
      {...localisation}
      enveloppe={(dessin) => (
        <Link
          className='marker-action'
          title={`Département ${nom}`}
          tabIndex={tabulation(localisation)}
          scroll={false}
          href={hrefWithSearchParams(`/${regions.find(regionMatchingDepartement({ code }))?.slug}/${slug}`)(searchParams, [
            'page'
          ])}
          prefetch={false}
          aria-label={`${nom} : ${nombreLieux} lieux`}
          onClick={() =>
            trackEvent({ category: TrackerCategory.NAVIGATION, action: TrackerAction.DEPARTMENT_SELECT, name: nom })
          }
        >
          {dessin}
        </Link>
      )}
    >
      {nombreLieux}
    </ClusterMarker>
  ));
};
