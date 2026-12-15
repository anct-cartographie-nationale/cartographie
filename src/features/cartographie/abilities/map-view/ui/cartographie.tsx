'use client';

import { Map as MapLibre, NavigationControl, type ViewStateChangeEvent } from 'react-map-gl/maplibre';
import 'maplibre-gl/dist/maplibre-gl.css';
import '@/libraries/map/maplibre-worker';
import { Button, Loading } from '@arckit/daisyui/primitives';
import { useTheme } from 'next-themes';
import type { ReactNode } from 'react';
import { useMemo, useState } from 'react';
import { RiFullscreenExitLine, RiFullscreenLine, RiListUnordered, RiStackLine } from 'react-icons/ri';
import { TrackerAction, TrackerCategory, trackEvent } from '@/configuration/telemetry/event-tracker';
import { type Departement, departementMatchingSlug, france, type Region, regionMatchingSlug } from '@/libraries/collectivites';
import { inject } from '@/libraries/injection';
import {
  createStyledMapStream,
  isLastUserMapCentre,
  load$,
  publishBoundingBox,
  publishMap,
  publishZoom,
  saveMapLocation,
  setUserMapMove,
  useMapLocation,
  zoom$
} from '@/libraries/map';
import { hrefWithSearchParams } from '@/libraries/nextjs';
import { usePathname, useSearchParams } from '@/libraries/nextjs/shim';
import { Subscribe, useTap } from '@/libraries/reactivity';
import { DropdownControls } from '@/libraries/ui/map/dropdown-controls';
import { InternalButtonLink } from '@/libraries/ui/primitives/internal-link';
import { cn } from '@/libraries/utils';
import { ClientOnly } from '@/libraries/utils/client-only';
import { MAP_CONFIG } from '@/shared/injection';
import { MAP_STYLE, type MapStyle } from '../injection';
import { DepartementsOnMap } from './departements-on-map';
import { FragiliteNumeriqueLayers } from './fragilite-numerique-layers';
import { RegionsOnMap } from './regions-on-map';
import { useAutourFromMapMoves } from './use-autour-from-map-moves';

const ZOOM_MAXIMAL_DES_REGIONS = 7;

const ZOOM_MAXIMAL_DES_DEPARTEMENTS = 9;

const defaultConfig = france.find(({ nom }) => nom === 'France métropolitaine');

const publishMapWithOverlays =
  ({ addOverlays }: MapStyle) =>
  (map: ViewStateChangeEvent['target']) => {
    addOverlays(map);
    publishMap(map);
  };

const usePublishMapOnceStyled = (mapStyle: MapStyle) => {
  const { styledMap, firstStyledMap$ } = useMemo(createStyledMapStream<ViewStateChangeEvent['target']>, []);
  useTap(firstStyledMap$, publishMapWithOverlays(mapStyle));
  return styledMap;
};

const handleZoomEnd = ({ target }: ViewStateChangeEvent) => {
  publishZoom(target);
};

const handleMoveEnd = ({ target, originalEvent }: ViewStateChangeEvent) => {
  publishBoundingBox(target);
  saveMapLocation({ zoom: target.getZoom(), lng: target.getCenter().lng, lat: target.getCenter().lat });
  if (originalEvent) {
    setUserMapMove({ lat: target.getCenter().lat, lng: target.getCenter().lng, zoom: target.getZoom() });
  }
};

type ConfigurationParDefaut = NonNullable<typeof defaultConfig>;

const configurationInitiale = (
  defaut: ConfigurationParDefaut,
  mapConfig: { zoom?: number | undefined; latitude?: number | undefined; longitude?: number | undefined } | undefined,
  savedLocation: ReturnType<typeof useMapLocation>,
  isBackOnLastUserMove: boolean
) =>
  isBackOnLastUserMove && savedLocation
    ? {
        zoom: savedLocation.zoom,
        localisation: { latitude: savedLocation.latitude, longitude: savedLocation.longitude }
      }
    : {
        zoom: mapConfig?.zoom ?? defaut?.zoom,
        localisation: {
          latitude: mapConfig?.latitude ?? defaut.localisation.latitude,
          longitude: mapConfig?.longitude ?? defaut.localisation.longitude
        }
      };

const ChargementDeLaCarte = () => (
  <Subscribe to$={load$}>
    {(isLoading) =>
      isLoading && (
        <>
          <div className='absolute z-30 left-0 right-0 top-0 bottom-0 flex justify-center'>
            <span className='bg-base-100 text-primary text-sm absolute my-8 py-2 px-4 rounded-lg shadow-lg'>
              <Loading scale='loading-xs' isLoading />
              &emsp;Chargement
            </span>
          </div>
          <div className='bg-base-100 opacity-40 absolute z-20 left-0 right-0 top-0 bottom-0' />
        </>
      )
    }
  </Subscribe>
);

const BoutonPleinEcran = ({ fullScreen, basculer }: { fullScreen: boolean; basculer: () => void }) => (
  <div className='absolute right-0 bottom-25 z-1 my-6 mx-2 invisible lg:visible'>
    <Button
      kind='btn-ghost'
      className='px-2 bg-base-100 text-primary shadow rounded'
      aria-label={fullScreen ? 'Quitter le plein écran' : 'Plein écran'}
      onClick={() => {
        trackEvent({
          category: TrackerCategory.MAP,
          action: TrackerAction.FULLSCREEN_TOGGLE,
          name: fullScreen ? 'exit' : 'enter'
        });
        basculer();
      }}
    >
      {fullScreen ? <RiFullscreenExitLine size={24} aria-hidden /> : <RiFullscreenLine size={24} aria-hidden />}
    </Button>
  </div>
);

const IndicateursDeLaCarte = ({
  fragiliteNumeriqueLayer,
  basculer
}: {
  fragiliteNumeriqueLayer: boolean;
  basculer: () => void;
}) => (
  <DropdownControls
    position='bottom-left'
    trigger={
      <>
        <RiStackLine />
        Les indicateurs
      </>
    }
    items={{
      fragiliteNumerique: (
        <Button
          className='text-start inline'
          kind='btn-ghost'
          onClick={() => {
            trackEvent({
              category: TrackerCategory.MAP,
              action: TrackerAction.LAYER_TOGGLE,
              name: fragiliteNumeriqueLayer ? 'hide' : 'show'
            });
            basculer();
          }}
        >
          Fragilité numérique
        </Button>
      )
    }}
  />
);

export const Cartographie = ({
  regions,
  departements,
  lieuxSlot
}: {
  regions: (Region & { nombreLieux: number })[];
  departements: (Departement & { nombreLieux: number })[];
  lieuxSlot?: ReactNode;
}) => {
  const pathname = usePathname();
  const [selectedRegionSlug, selectedDepartementSlug] = pathname.split('/').filter((segment) => segment.length > 0);
  const selectedRegion = regions.find(regionMatchingSlug(selectedRegionSlug));
  const selectedDepartement = departements.find(departementMatchingSlug(selectedDepartementSlug));
  const searchParams = useSearchParams();
  const [fullScreen, setFullScreen] = useState(false);
  const [fragiliteNumeriqueLayer, setFragiliteNumeriqueLayer] = useState<boolean>(false);
  const { theme } = useTheme();
  const savedLocation = useMapLocation();
  const mapStyle = inject(MAP_STYLE);

  useAutourFromMapMoves();
  const publishStyledMap = usePublishMapOnceStyled(mapStyle);

  if (defaultConfig == null) {
    return null;
  }

  const config = configurationInitiale(
    defaultConfig,
    inject(MAP_CONFIG),
    savedLocation,
    isLastUserMapCentre({ lat: Number(searchParams.get('lat')), lng: Number(searchParams.get('lng')) })
  );

  return (
    <ClientOnly>
      <div className={cn('w-full h-full relative', fullScreen && 'absolute', theme === 'dark' && 'invert-90')}>
        <ChargementDeLaCarte />
        {selectedRegion && selectedDepartement && (
          <InternalButtonLink
            href={hrefWithSearchParams(`/${selectedRegion.slug}/${selectedDepartement.slug}/lieux`)(
              new URLSearchParams(searchParams),
              ['page']
            )}
            color='btn-primary'
            className='absolute right-0 m-6 z-1 invisible lg:visible'
          >
            <RiListUnordered aria-hidden={true} />
            Afficher la liste
          </InternalButtonLink>
        )}
        <BoutonPleinEcran fullScreen={fullScreen} basculer={() => setFullScreen((prev) => !prev)} />
        <Subscribe to$={zoom$} startWith={config.zoom}>
          {(zoom) => (
            <MapLibre
              onZoomEnd={handleZoomEnd}
              onMoveEnd={handleMoveEnd}
              onStyleData={({ target }) => publishStyledMap(target)}
              initialViewState={{ ...config.localisation, zoom }}
              style={{ width: '100%', height: '100%' }}
              mapStyle={mapStyle.style}
            >
              <FragiliteNumeriqueLayers fragiliteNumeriqueLayer={fragiliteNumeriqueLayer} zoom={zoom} />
              {zoom <= ZOOM_MAXIMAL_DES_REGIONS && <RegionsOnMap regions={regions} selectedRegion={selectedRegion} />}
              {zoom > ZOOM_MAXIMAL_DES_REGIONS && zoom <= ZOOM_MAXIMAL_DES_DEPARTEMENTS && (
                <DepartementsOnMap departements={departements} regions={regions} selectedRegion={selectedRegion} />
              )}
              {zoom > ZOOM_MAXIMAL_DES_DEPARTEMENTS && lieuxSlot}
              <NavigationControl position='bottom-right' showCompass={false} />
              <IndicateursDeLaCarte
                fragiliteNumeriqueLayer={fragiliteNumeriqueLayer}
                basculer={() => setFragiliteNumeriqueLayer((prev) => !prev)}
              />
            </MapLibre>
          )}
        </Subscribe>
      </div>
    </ClientOnly>
  );
};
