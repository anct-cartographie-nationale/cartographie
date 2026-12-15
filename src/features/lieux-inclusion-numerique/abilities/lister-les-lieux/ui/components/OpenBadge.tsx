'use client';

import { Badge } from '@arckit/daisyui/primitives';
import { fuseauHoraireDuCodeInsee } from '@/libraries/collectivites';
import { isOpenAt } from '../presenters/open-badge.presenter';

export const OpenBadge = ({ horaires, codeInsee, maintenant }: { horaires: string; codeInsee: string; maintenant: Date }) =>
  isOpenAt(maintenant, fuseauHoraireDuCodeInsee(codeInsee))(horaires) ? (
    <Badge color='badge-success' scale='badge-sm' className='font-bold uppercase'>
      Ouvert
    </Badge>
  ) : null;
