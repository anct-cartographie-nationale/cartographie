import { Badge } from '@arckit/daisyui/primitives';
import { RiCheckboxCircleFill, RiCloseCircleFill, RiInformationLine } from 'react-icons/ri';
import { openingState } from '../../presenter/opening-hours.presenter';

const days = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];

type CurrentlyOpenProps = {
  osmOpeningHours?: string;
  maintenant: Date;
  fuseauHoraire: string;
};

export const CurrentlyOpen = ({ osmOpeningHours, maintenant, fuseauHoraire }: CurrentlyOpenProps) => {
  const state = openingState(maintenant, fuseauHoraire)(osmOpeningHours);

  if (!state) {
    return;
  }

  if (!('isOpen' in state)) {
    return (
      <p className='flex gap-2 items-center font-semibold'>
        <RiInformationLine size={20} className='text-primary shrink-0' aria-hidden={true} />
        {state.comment}
      </p>
    );
  }

  return (
    <div className='flex gap-2'>
      {state.isOpen ? (
        <>
          <Badge color='badge-success' className='font-bold uppercase gap-1'>
            <RiCheckboxCircleFill size={16} aria-hidden={true} />
            Ouvert
          </Badge>
          {state.time && <span className='font-semibold'>Ferme à {state.time}</span>}
        </>
      ) : (
        <>
          <Badge color='badge-error' className='font-bold uppercase gap-1'>
            <RiCloseCircleFill size={16} aria-hidden={true} />
            Fermé
          </Badge>
          {state.time && (
            <span className='font-semibold'>
              Ouvre {state.today ? 'aujourd’hui' : days[state.day]} à {state.time}
              {state.comment && ` (${state.comment})`}
            </span>
          )}
        </>
      )}
    </div>
  );
};
