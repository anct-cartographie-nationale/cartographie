'use client';

import { type MouseEvent, memo, Suspense, useMemo, useState } from 'react';
import { Popup } from 'react-map-gl/maplibre';
import { useFilteredSearchParams } from '@/libraries/filtre-de-territoire';
import { withoutAutourParams } from '@/libraries/inclusion-numerique-api/filters/autour';
import { inject } from '@/libraries/injection';
import { map$, type Position2D, type publishMap, spiderifyOffsets } from '@/libraries/map';
import { hrefWithSearchParams } from '@/libraries/nextjs';
import { Link, useSearchParams } from '@/libraries/nextjs/shim';
import { useSubscribe } from '@/libraries/reactivity';
import { Subscribe } from '@/libraries/reactivity/components';
import { ClusterMarker, LieuMarker } from '@/libraries/ui/map';
import { useLieuHighlight } from '../../../../ui/hooks/use-lieu-highlight';
import { LIEUX_SUR_LA_CARTE } from '../../action/lieux-sur-la-carte.key';
import { isCluster, isLieu, type PointDuLieu, type Regroupement } from '../../domain/lieu';
import type { Regroupeur } from '../../domain/ports';

const HAUTEUR_DU_MARQUEUR_SOUS_LE_NOM = 20;

const toSpiderifyPoint = ({ properties }: PointDuLieu) => ({
  id: properties.id,
  position: [properties.longitude, properties.latitude] satisfies Position2D
});

const NO_OFFSET: Position2D = [0, 0];

const LieuMarkerLink = memo(
  ({ feature, offset, searchParams }: { feature: PointDuLieu; offset: Position2D; searchParams: URLSearchParams }) => {
    const [hovered, setHovered] = useState(false);
    const { isHighlighted, handlers } = useLieuHighlight(feature.properties.id);

    return (
      <LieuMarker
        title={feature.properties.nom}
        offset={offset}
        isHighlighted={isHighlighted}
        {...feature.properties}
        enveloppe={(dessin) => (
          <Link
            className='marker-action'
            href={hrefWithSearchParams(`/lieux/${feature.properties.id}`)(searchParams, ['page'])}
            prefetch={false}
            aria-label={feature.properties.nom}
            onFocus={handlers.onFocus}
            onBlur={handlers.onBlur}
            onMouseEnter={() => {
              setHovered(true);
              handlers.onMouseEnter();
            }}
            onMouseLeave={() => {
              setHovered(false);
              handlers.onMouseLeave();
            }}
          >
            {hovered && (
              <Popup
                {...feature.properties}
                anchor='bottom'
                offset={[offset[0], offset[1] - HAUTEUR_DU_MARQUEUR_SOUS_LE_NOM]}
                closeButton={false}
              >
                <h2 className='font-bold uppercase text-center'>{feature.properties.nom}</h2>
              </Popup>
            )}
            {dessin}
          </Link>
        )}
      />
    );
  }
);

LieuMarkerLink.displayName = 'LieuMarkerLink';

type Carte = Parameters<typeof publishMap>[0];

const zoomerSurLeGroupe =
  (map: Carte | undefined, supercluster: Regroupeur) =>
  ({ geometry, properties }: Regroupement) =>
  ({ nativeEvent }: MouseEvent) =>
    map?.flyTo(
      {
        center: [geometry.coordinates?.[0] ?? 0, geometry.coordinates?.[1] ?? 0],
        zoom: supercluster.getClusterExpansionZoom(properties.cluster_id),
        duration: 400
      },
      { originalEvent: nativeEvent }
    );

const ClusterButton = ({
  feature,
  isHighlighted,
  onClick
}: {
  feature: Regroupement;
  isHighlighted: boolean;
  onClick: (event: MouseEvent) => void;
}) => (
  <ClusterMarker
    latitude={feature.geometry.coordinates?.[1] ?? 0}
    longitude={feature.geometry.coordinates?.[0] ?? 0}
    isHighlighted={isHighlighted}
    enveloppe={(dessin) => (
      <button
        type='button'
        className='marker-action'
        aria-label={`Zoomer sur ce groupe de ${feature.properties.point_count} lieux`}
        onClick={onClick}
      >
        {dessin}
      </button>
    )}
  >
    {feature.properties.point_count}
  </ClusterMarker>
);

export const LieuxOnMapContent = () => {
  const urlSearchParams = useSearchParams();
  const baseSearchParams: URLSearchParams = useMemo(() => withoutAutourParams(urlSearchParams), [urlSearchParams]);
  const searchParams = useFilteredSearchParams(baseSearchParams);

  const filtres = searchParams.toString();

  const [map] = useSubscribe(map$);

  const { creerSupercluster, lieuxWithHighlight$ } = inject(LIEUX_SUR_LA_CARTE);

  const supercluster = useMemo(creerSupercluster, [creerSupercluster]);

  const lieux$Instance = useMemo(
    () => lieuxWithHighlight$(supercluster, new URLSearchParams(filtres)),
    [lieuxWithHighlight$, supercluster, filtres]
  );

  const handleSplitCluster = zoomerSurLeGroupe(map, supercluster);

  return (
    <Subscribe to$={lieux$Instance}>
      {({ features, highlightedClusterId }) => {
        const offsets = spiderifyOffsets(features.filter(isLieu).map(toSpiderifyPoint));

        return features.map((feature) =>
          isCluster(feature) ? (
            <ClusterButton
              key={feature.id}
              feature={feature}
              isHighlighted={feature.properties.cluster_id === highlightedClusterId}
              onClick={handleSplitCluster(feature)}
            />
          ) : (
            <LieuMarkerLink
              key={feature.properties.id}
              feature={feature}
              offset={offsets.get(feature.properties.id) ?? NO_OFFSET}
              searchParams={searchParams}
            />
          )
        );
      }}
    </Subscribe>
  );
};

export const LieuxOnMap = () => (
  <Suspense fallback={<p role='status'>Chargement...</p>}>
    <LieuxOnMapContent />
  </Suspense>
);
