import { TrackerAction, TrackerCategory, trackEvent } from '@/configuration/telemetry/event-tracker';
import type { Region } from '@/libraries/collectivites';
import { hrefWithSearchParams } from '@/libraries/nextjs';
import { Link, useSearchParams } from '@/libraries/nextjs/shim';
import { ClusterMarker } from '@/libraries/ui/map';
import { useTabulationDesMarqueurs } from '../hooks/use-tabulation-des-marqueurs';

export const RegionsOnMap = ({
  regions,
  selectedRegion
}: {
  regions: (Region & { nombreLieux: number })[];
  selectedRegion: Region | undefined;
}) => {
  const tabulation = useTabulationDesMarqueurs();
  const urlSearchParams = useSearchParams();
  const searchParams: URLSearchParams = new URLSearchParams(urlSearchParams);

  return regions.map(({ code, localisation, slug, nom, nombreLieux }) => (
    <ClusterMarker
      key={code}
      isMuted={selectedRegion != null && selectedRegion.code !== code}
      {...localisation}
      enveloppe={(dessin) => (
        <Link
          className='marker-action'
          title={`Région ${nom}`}
          tabIndex={tabulation(localisation)}
          scroll={false}
          href={hrefWithSearchParams(`/${slug}`)(searchParams, ['page'])}
          prefetch={false}
          aria-label={`${nom} : ${nombreLieux} lieux`}
          onClick={() => trackEvent({ category: TrackerCategory.NAVIGATION, action: TrackerAction.REGION_SELECT, name: nom })}
        >
          {dessin}
        </Link>
      )}
    >
      {nombreLieux}
    </ClusterMarker>
  ));
};
