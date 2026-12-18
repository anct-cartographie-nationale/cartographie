'use client';

import { Button } from '@arckit/daisyui/primitives';
import dynamic from 'next/dynamic';
import { type ReactNode, useState } from 'react';
import type { Departement, Region } from '@/libraries/collectivites';
import { provide } from '@/libraries/injection';
import { QuandVisible } from '@/libraries/reactivity/components';
import { cn } from '@/libraries/utils';

const LazyMap = dynamic(
  async () => {
    const [
      { MapProvider },
      { MAP_STYLE },
      { carteFacileMapStyle },
      { Cartographie },
      { LIEUX_SUR_LA_CARTE },
      { fetchLieuxForChunk, signalerZonesIndisponibles },
      { lieuxWithHighlight },
      { creerSupercluster },
      { LieuxOnMap }
    ] = await Promise.all([
      import('react-map-gl/maplibre'),
      import('@/features/cartographie/abilities/explorer-la-carte/action/map-style.key'),
      import('@/features/cartographie/abilities/explorer-la-carte/implementations/carte-facile/map-style.adapter'),
      import('@/features/cartographie/abilities/explorer-la-carte/ui/slots/Cartographie.slot'),
      import('@/features/lieux-inclusion-numerique/abilities/afficher-les-lieux-sur-la-carte/action/lieux-sur-la-carte.key'),
      import(
        '@/features/lieux-inclusion-numerique/abilities/afficher-les-lieux-sur-la-carte/implementations/api/lieux-for-chunk.query'
      ),
      import(
        '@/features/lieux-inclusion-numerique/abilities/afficher-les-lieux-sur-la-carte/implementations/rxjs/lieux.stream'
      ),
      import(
        '@/features/lieux-inclusion-numerique/abilities/afficher-les-lieux-sur-la-carte/implementations/supercluster/supercluster.adapter'
      ),
      import('@/features/lieux-inclusion-numerique/abilities/afficher-les-lieux-sur-la-carte/ui/slots/LieuxOnMap.slot')
    ]);

    provide(MAP_STYLE, carteFacileMapStyle);
    provide(LIEUX_SUR_LA_CARTE, {
      creerSupercluster,
      lieuxWithHighlight$: lieuxWithHighlight(fetchLieuxForChunk, signalerZonesIndisponibles)
    });

    return ({
      regions,
      departements
    }: {
      regions: (Region & { nombreLieux: number })[];
      departements: (Departement & { nombreLieux: number })[];
    }) => (
      <MapProvider>
        <Cartographie regions={regions} departements={departements} lieuxSlot={<LieuxOnMap />} />
      </MapProvider>
    );
  },
  { ssr: false, loading: () => <div className='w-full h-full bg-base-300 animate-pulse' /> }
);

const FondDeCarte = () => <div className='w-full h-full bg-base-300' />;

type ClientLayoutProps = {
  children: ReactNode;
  regions: (Region & { nombreLieux: number })[];
  departements: (Departement & { nombreLieux: number })[];
};

export const ClientLayout = ({ children, regions, departements }: ClientLayoutProps) => {
  const [showMap, setShowMap] = useState(false);

  return (
    <>
      <div className='flex flex-1 overflow-hidden'>
        <div
          className={cn(
            'flex lg:flex-row flex-col lg:flex-nowrap flex-wrap w-full transition-transform duration-200 ease-in-out lg:translate-x-0',
            showMap ? '-translate-x-full' : 'translate-x-0'
          )}
        >
          <div className='lg:w-165 w-full h-full px-12 pt-8 pb-14 overflow-auto'>{children}</div>
          <QuandVisible className='w-full h-full' enAttente={<FondDeCarte />}>
            <LazyMap regions={regions} departements={departements} />
          </QuandVisible>
        </div>
      </div>
      <Button className='lg:hidden' color='btn-primary' scale='btn-lg' onClick={() => setShowMap(!showMap)}>
        {showMap ? 'Masquer' : 'Afficher'} la carte
      </Button>
    </>
  );
};
