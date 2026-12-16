'use client';

import { Button, Input } from '@arckit/daisyui/primitives';
import { useId, useRef } from 'react';
import { RiCloseCircleFill, RiSearchLine } from 'react-icons/ri';
import { TrackerAction, TrackerCategory, trackEvent } from '@/configuration/telemetry/event-tracker';
import type { Address } from '@/libraries/geoplateforme';
import { highlightCommune, map$, removeHighlightDecoupageAdministratif, requestResultsFocus } from '@/libraries/map';
import { usePathname, useRouter, useSearchParams } from '@/libraries/nextjs/shim';
import { useSubscribe } from '@/libraries/reactivity';
import { ComboBox, Options } from '@/libraries/ui/primitives';
import { cn } from '@/libraries/utils';
import { AddressComboBox, AddressOptions } from '../forms/AddressComboBox';
import { destinationDeLAdresse, hrefApresEffacement, natureDeLAdresse } from '../presenters/search-address.presenter';

type Navigation = {
  map: Parameters<typeof highlightCommune>[0] | undefined;
  router: ReturnType<typeof useRouter>;
  searchParams: ReturnType<typeof useSearchParams>;
};

const allerALAdresse = (address: Address, { map, router, searchParams }: Navigation) => {
  trackEvent({
    category: TrackerCategory.SEARCH,
    action: TrackerAction.SEARCH_SELECT,
    name: natureDeLAdresse(address)
  });

  const destination = destinationDeLAdresse(address, new URLSearchParams(searchParams));

  if (!destination) {
    return;
  }
  if (map && destination.recentrage) {
    highlightCommune(map, destination.recentrage.commune);
    map.flyTo({ center: destination.recentrage.centre, zoom: 13, duration: 400 });
  }
  if (destination.focus) {
    requestResultsFocus(destination.focus);
  }
  router.push(destination.chemin, { scroll: false });
};

export const SearchAddress = ({ className }: { className?: string }) => {
  const inputId = useId();
  const champ = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [map] = useSubscribe(map$);

  return (
    <ComboBox
      {...AddressComboBox}
      onSelectedItemChange={(address: Address) => allerALAdresse(address, { map, router, searchParams })}
    >
      {({ getLabelProps, getInputProps, getToggleButtonProps, ...options }) => (
        <div className='w-full sm:w-auto'>
          <label {...getLabelProps()} htmlFor={inputId} className='sr-only'>
            Rechercher une adresse
          </label>
          <Input
            className={cn(className, 'text-sm')}
            scale='input-lg'
            type='text'
            placeholder='Code postal, commune, adresse, …'
            right={
              <>
                {options.selectedItem != null && (
                  <Button
                    type='button'
                    kind='btn-link'
                    className='p-0'
                    title='Effacer la recherche'
                    onClick={() => {
                      const href = hrefApresEffacement(
                        pathname,
                        options.selectedItem?.citycode,
                        new URLSearchParams(searchParams)
                      );
                      options.reset();
                      champ.current?.focus();
                      map && removeHighlightDecoupageAdministratif(map);
                      if (href !== undefined) {
                        router.push(href, { scroll: false });
                      }
                    }}
                  >
                    <RiCloseCircleFill size={24} />
                  </Button>
                )}
                <Button
                  color='btn-primary'
                  scale='btn-lg'
                  className='p-3'
                  title='Afficher les résultats'
                  {...getToggleButtonProps({ type: 'button' })}
                >
                  <RiSearchLine size={24} />
                </Button>
              </>
            }
            {...getInputProps({ ref: champ, id: inputId })}
          />
          <Options
            {...options}
            {...AddressOptions}
            notice={
              options.payload.unavailable == null
                ? undefined
                : `Recherche momentanément indisponible : ${options.payload.unavailable.join(', ')}`
            }
          />
        </div>
      )}
    </ComboBox>
  );
};
