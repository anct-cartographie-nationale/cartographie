import { ButtonLink } from '@arckit/daisyui/primitives';
import type { ReactNode } from 'react';
import { RiExternalLinkLine, RiUserFill } from 'react-icons/ri';
import { CoopLogo, MonInclusionNumeriqueLogo } from '@/libraries/ui/logos';
import { coopLieuUrl, monInclusionNumeriqueLieuUrl } from '../../domain/lieu-edit-links';

type ChoiceProps = {
  icon: ReactNode;
  title: string;
  description: string;
  children: ReactNode;
};

const Choice = ({ icon, title, description, children }: ChoiceProps) => (
  <li className='flex flex-col sm:flex-row gap-4 sm:items-center px-4 py-6 border-b border-base-200'>
    <div className='flex gap-4 items-center flex-1'>
      <span className='shrink-0 text-primary'>{icon}</span>
      <div>
        <p className='font-semibold'>{title}</p>
        <p className='text-sm text-neutral'>{description}</p>
      </div>
    </div>
    {children}
  </li>
);

const ExternalChoiceLink = ({ href, children }: { href: string; children: ReactNode }) => (
  <ButtonLink href={href} target='_blank' rel='noopener noreferrer' kind='btn-outline' color='btn-primary'>
    {children}
    <RiExternalLinkLine size={16} aria-hidden={true} />
    <span className='sr-only'>(nouvelle fenêtre)</span>
  </ButtonLink>
);

type LieuEditChoicesProps = {
  lieuId: string;
  titleId: string;
  reportAction: ReactNode;
};

export const LieuEditChoices = ({ lieuId, titleId, reportAction }: LieuEditChoicesProps) => (
  <>
    <h2 id={titleId} className='text-2xl font-bold mb-2'>
      Modifier les informations de ce lieu
    </h2>
    <p className='mb-4'>
      Choisissez votre situation. Pour modifier la fiche, vous serez redirigé vers l’outil indiqué et invité à vous connecter.
    </p>
    <ul className='border-t border-base-200'>
      <Choice
        icon={<CoopLogo />}
        title='Vous êtes médiateur numérique'
        description='Conseiller numérique, médiateur ou coordinateur numérique'
      >
        <ExternalChoiceLink href={coopLieuUrl(lieuId)}>Modifier sur La Coop</ExternalChoiceLink>
      </Choice>
      <Choice
        icon={<MonInclusionNumeriqueLogo />}
        title='Vous gérez ce lieu ou son secteur'
        description='Structure, réseau, membre de gouvernance'
      >
        <ExternalChoiceLink href={monInclusionNumeriqueLieuUrl(lieuId)}>Modifier sur MIN</ExternalChoiceLink>
      </Choice>
      <Choice
        icon={<RiUserFill size={24} aria-hidden={true} />}
        title='Vous avez repéré une erreur'
        description='Sans compte, signalez-la à l’équipe de la cartographie'
      >
        {reportAction}
      </Choice>
    </ul>
  </>
);
