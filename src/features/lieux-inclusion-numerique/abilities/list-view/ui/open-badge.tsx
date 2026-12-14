'use client';

import { Badge } from '@arckit/daisyui/primitives';
import { fuseauHoraireDuCodeInsee } from '@/libraries/collectivites';
import { isOpenAt } from '../presenter/open-badge.presenter';

export const OpenBadge = ({ horaires, codeInsee }: { horaires: string; codeInsee: string }) =>
  isOpenAt(new Date(), fuseauHoraireDuCodeInsee(codeInsee))(horaires) ? (
    <Badge color='badge-success' scale='badge-sm' className='font-bold uppercase'>
      Ouvert
    </Badge>
  ) : null;
