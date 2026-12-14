'use client';

import { Button } from '@arckit/daisyui/primitives';
import { AnimatePresence, motion } from 'framer-motion';
import { useState } from 'react';
import { RiArrowDownSLine, RiArrowUpSLine } from 'react-icons/ri';
import { ConumLogo, FranceServicesLogo } from '@/libraries/ui/logos';
import { fraicheurDuLieu, origineDesInformations } from '../../presenter/fraicheur.presenter';
import { WeekDay } from '../../presenter/opening-hours.presenter';
import { CurrentlyOpen } from './currently-open';
import { FraicheurBadge } from './fraicheur-badge';
import { TimeTable } from './time-table';

type InformationsGeneralesProps = {
  nom: string;
  dateMaj: string;
  source: string;
  fuseauHoraire: string;
  osmOpeningHours?: string;
  isFranceServices?: boolean;
  isConum?: boolean;
};

export const InformationsGenerales = ({
  nom,
  dateMaj,
  source,
  fuseauHoraire,
  osmOpeningHours,
  isFranceServices = false,
  isConum = false
}: InformationsGeneralesProps) => {
  const [openHoursIsVisible, setOpenHoursIsVisible] = useState(false);
  const maintenant = new Date();
  const fraicheur = fraicheurDuLieu(dateMaj, maintenant);

  return (
    <>
      <div className='flex flex-wrap items-center gap-2 text-sm text-neutral mb-2'>
        <FraicheurBadge {...fraicheur} />
        <span>{origineDesInformations(fraicheur.date, source)}</span>
      </div>
      <div className='flex sm:flex-row flex-col justify-between items-center gap-6'>
        <h1 className='text-4xl text-base-title font-bold'>{nom}</h1>
        <div className='flex gap-2'>
          {isFranceServices && <FranceServicesLogo width={96} height={96} className='border-1 border-base-200 rounded-lg' />}
          {isConum && <ConumLogo width={96} height={96} className='border-1 border-base-200 rounded-lg' />}
        </div>
      </div>
      {osmOpeningHours && (
        <>
          <div className='flex sm:flex-row flex-col gap-4 justify-between items-center mt-2'>
            <CurrentlyOpen osmOpeningHours={osmOpeningHours} maintenant={maintenant} fuseauHoraire={fuseauHoraire} />
            <Button kind='btn-ghost' type='button' onClick={() => setOpenHoursIsVisible(!openHoursIsVisible)}>
              {openHoursIsVisible ? (
                <>
                  Masquer les horaires <RiArrowUpSLine size={24} className='text-primary' aria-hidden={true} />
                </>
              ) : (
                <>
                  Afficher les horaires <RiArrowDownSLine size={24} className='text-primary' aria-hidden={true} />
                </>
              )}
            </Button>
          </div>
          <AnimatePresence>
            {openHoursIsVisible && (
              <motion.div
                className='mt-3 overflow-hidden'
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.3, ease: 'easeInOut' }}
              >
                <span className='text-neutral'>Horaires d’ouverture du lieu</span>
                <TimeTable
                  osmOpeningHours={osmOpeningHours}
                  maintenant={maintenant}
                  fuseauHoraire={fuseauHoraire}
                  daysOfWeek={{
                    'Lun.': WeekDay.Monday,
                    'Mar.': WeekDay.Tuesday,
                    'Mer.': WeekDay.Wednesday,
                    'Jeu.': WeekDay.Thursday,
                    'Ven.': WeekDay.Friday,
                    'Sam.': WeekDay.Saturday,
                    'Dim.': WeekDay.Sunday
                  }}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </>
      )}
    </>
  );
};
