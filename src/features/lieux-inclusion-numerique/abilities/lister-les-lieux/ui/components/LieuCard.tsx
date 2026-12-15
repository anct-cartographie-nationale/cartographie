import { Badge, Card } from '@arckit/daisyui/primitives';
import type { ReactNode } from 'react';
import { RiMapPin2Line, RiPhoneLine } from 'react-icons/ri';
import type { LieuListItem } from '@/libraries/inclusion-numerique-api/types';
import { ConumLogo, FranceServicesLogo } from '@/libraries/ui/logos';
import { LieuLogo } from '@/libraries/ui/logos/lieu.logo';
import { cn } from '@/libraries/utils';
import { adresseComplete } from '../presenters/adresse.presenter';
import { distanceLabel } from '../presenters/distance.presenter';
import { OpenBadge } from './OpenBadge';

type LieuCardProps = Omit<LieuListItem, 'id' | 'region' | 'departement'> & {
  size: 'md' | 'lg';
  maintenant: Date;
  className?: string;
};

export const LieuCard = ({
  nom,
  adresse,
  telephone,
  distance,
  horaires,
  isByAppointment,
  isFranceServices,
  isConum,
  size,
  maintenant,
  className
}: LieuCardProps): ReactNode => (
  <Card kind='card-border' className={className} data-testid='lieu-card'>
    <div className='card-body'>
      <div className='flex justify-between gap-4'>
        <div>
          <h2 className={cn('card-title text-primary', size === 'lg' && 'text-xl')}>{nom}</h2>
          {(horaires || isByAppointment) && (
            <div className={cn('flex gap-2', size === 'md' && 'mt-2', size === 'lg' && 'mt-3')}>
              {horaires && <OpenBadge horaires={horaires} codeInsee={adresse.code_insee} maintenant={maintenant} />}
              {isByAppointment && (
                <Badge color='badge-info' scale='badge-sm' className='font-bold uppercase'>
                  Sur rendez-vous
                </Badge>
              )}
            </div>
          )}
        </div>
        <div className='flex gap-1'>
          {isFranceServices && <FranceServicesLogo />}
          {isConum && <ConumLogo />}
          {!(isFranceServices || isConum) && <LieuLogo />}
        </div>
      </div>
      {size === 'md' && (
        <div className='flex gap-1 justify-between text-neutral'>
          <div>{adresse.commune}</div>
          {distance && <div>{distanceLabel(distance)}</div>}
        </div>
      )}
      {size === 'lg' && (
        <div className='text-base'>
          {telephone && (
            <div className='flex gap-2 items-center'>
              <RiPhoneLine aria-hidden={true} /> {telephone}
            </div>
          )}
          <div className='flex gap-2 items-center'>
            <RiMapPin2Line aria-hidden={true} />
            {adresseComplete(adresse)}
          </div>
        </div>
      )}
    </div>
  </Card>
);
