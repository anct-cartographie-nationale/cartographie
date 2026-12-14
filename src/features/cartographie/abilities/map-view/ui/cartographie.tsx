'use client';

import { addOverlay, mapStyles, Overlay } from 'carte-facile';
import { Map as MapLibre, NavigationControl, type ViewStateChangeEvent } from 'react-map-gl/maplibre';
import 'maplibre-gl/dist/maplibre-gl.css';
import '@/libraries/map/maplibre-worker';
import { Button, Loading } from '@arckit/daisyui/primitives';
import { useTheme } from 'next-themes';
import type { ReactNode } from 'react';
import { useMemo, useState } from 'react';
import { RiFullscreenExitLine, RiFullscreenLine, RiListUnordered, RiStackLine } from 'react-icons/ri';
import { distinctUntilChanged, ReplaySubject } from 'rxjs';
import { TrackerAction, TrackerCategory, trackEvent } from '@/configuration/telemetry/event-tracker';
import { type Departement, departementMatchingSlug, france, type Region, regionMatchingSlug } from '@/libraries/collectivites';
import { inject } from '@/libraries/injection';
import {
  isLastUserMapCentre,
  load$,
  setBoundingBox,
  setMap,
  setUserMapMove,
  setZoom,
  useMapLocation,
  zoom$
} from '@/libraries/map';
import { hrefWithSearchParams } from '@/libraries/nextjs';
import { usePathname, useSearchParams } from '@/libraries/nextjs/shim';
import { Subscribe, useTap } from '@/libraries/reactivity/Subscribe';
import { DropdownControls } from '@/libraries/ui/map/dropdown-controls';
import { InternalButtonLink } from '@/libraries/ui/primitives/internal-link';
import { cn } from '@/libraries/utils';
import { ClientOnly } from '@/libraries/utils/client-only';
import { MAP_CONFIG } from '@/shared/injection';
import { DepartementsOnMap } from './departements-on-map';
import { FragiliteNumeriqueLayers } from './fragilite-numerique-layers';
import { RegionsOnMap } from './regions-on-map';
import { useAutourFromMapMoves } from './use-autour-from-map-moves';

const defaultConfig = france.find(({ nom }) => nom === 'France métropolitaine');

export const saveMapLocation = (zoom: number, lng: number, lat: number) => {
  sessionStorage.setItem('mapLocation', JSON.stringify({ zoom, lng, lat }));
};

const publishBoundingBox = (target: ViewStateChangeEvent['target']) => {
  const lngLatBounds = target.getBounds();
  setBoundingBox([lngLatBounds.getWest(), lngLatBounds.getSouth(), lngLatBounds.getEast(), lngLatBounds.getNorth()]);
};

const publishMap = (map: ViewStateChangeEvent['target']) => {
  addOverlay(map, Overlay.administrativeBoundaries);
  setMap(map);
  publishBoundingBox(map);
};

const usePublishMapOnceStyled = () => {
  const styledMap$ = useMemo(() => new ReplaySubject<ViewStateChangeEvent['target']>(1), []);
  const firstStyledMap$ = useMemo(() => styledMap$.pipe(distinctUntilChanged()), [styledMap$]);
  useTap(firstStyledMap$, publishMap);
  return (map: ViewStateChangeEvent['target']) => styledMap$.next(map);
};

const handleZoomEnd = ({ target }: ViewStateChangeEvent) => {
  setZoom(target.getZoom());
};

const handleMoveEnd = ({ target, originalEvent }: ViewStateChangeEvent) => {
  publishBoundingBox(target);
  saveMapLocation(target.getZoom(), target.getCenter().lng, target.getCenter().lat);
  if (originalEvent) setUserMapMove({ lat: target.getCenter().lat, lng: target.getCenter().lng, zoom: target.getZoom() });
};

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

  useAutourFromMapMoves();
  const publishStyledMap = usePublishMapOnceStyled();

  if (defaultConfig == null) return null;

  const mapConfig = inject(MAP_CONFIG);
  const isBackOnLastUserMove = isLastUserMapCentre({
    lat: Number(searchParams.get('lat')),
    lng: Number(searchParams.get('lng'))
  });
  const config =
    isBackOnLastUserMove && savedLocation
      ? {
          zoom: savedLocation.zoom,
          localisation: { latitude: savedLocation.latitude, longitude: savedLocation.longitude }
        }
      : {
          zoom: mapConfig?.zoom ?? defaultConfig?.zoom,
          localisation: {
            latitude: mapConfig?.latitude ?? defaultConfig.localisation.latitude,
            longitude: mapConfig?.longitude ?? defaultConfig.localisation.longitude
          }
        };

  return (
    <ClientOnly>
      <div className={cn('w-full h-full relative', fullScreen && 'absolute', theme === 'dark' && 'invert-90')}>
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
              setFullScreen((prev) => !prev);
            }}
          >
            {fullScreen ? <RiFullscreenExitLine size={24} aria-hidden /> : <RiFullscreenLine size={24} aria-hidden />}
          </Button>
        </div>
        <Subscribe to$={zoom$} startWith={config.zoom}>
          {(zoom) => (
            <MapLibre
              onZoomEnd={handleZoomEnd}
              onMoveEnd={handleMoveEnd}
              onStyleData={({ target }) => publishStyledMap(target)}
              initialViewState={{ ...config.localisation, zoom }}
              style={{ width: '100%', height: '100%' }}
              mapStyle={mapStyles.simple}
            >
              <FragiliteNumeriqueLayers fragiliteNumeriqueLayer={fragiliteNumeriqueLayer} zoom={zoom} />
              {zoom <= 7 && <RegionsOnMap regions={regions} selectedRegion={selectedRegion} />}
              {zoom > 7 && zoom <= 9 && (
                <DepartementsOnMap departements={departements} regions={regions} selectedRegion={selectedRegion} />
              )}
              {zoom > 9 && lieuxSlot}
              <NavigationControl position='bottom-right' showCompass={false} />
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
                        setFragiliteNumeriqueLayer((prev) => !prev);
                      }}
                    >
                      Fragilité numérique
                    </Button>
                  )
                }}
              />
            </MapLibre>
          )}
        </Subscribe>
      </div>
    </ClientOnly>
  );
};
