import { Badge } from '@arckit/daisyui/primitives';
import { RiCheckboxCircleFill, RiCloseCircleFill, RiInformationLine } from 'react-icons/ri';
import { fermetureAffichee, openingState, ouvertureAffichee } from '../../presenter/opening-hours.presenter';

const Mention = ({ texte }: { texte: string | undefined }) => (texte ? <span className='font-semibold'>{texte}</span> : null);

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
          <Mention texte={fermetureAffichee(state)} />
        </>
      ) : (
        <>
          <Badge color='badge-error' className='font-bold uppercase gap-1'>
            <RiCloseCircleFill size={16} aria-hidden={true} />
            Fermé
          </Badge>
          <Mention texte={ouvertureAffichee(state)} />
        </>
      )}
    </div>
  );
};
