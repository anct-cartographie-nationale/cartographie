'use client';

import { ButtonLink } from '@arckit/daisyui/primitives';
import type { EditLieuActionProps } from '@/shared/injection/keys/edit-lieu-action.key';
import { EditLieuModal } from './edit-lieu-modal';
import { LieuEditChoices } from './lieu-edit-choices';

const reportHref = ({ lieuNom, lieuUrl }: Pick<EditLieuActionProps, 'lieuNom' | 'lieuUrl'>): string => {
  const subject = `Erreur signalée — ${lieuNom}`;
  const body = `URL de la page concernée : ${lieuUrl}`;
  return `mailto:carto@inclusion-numerique.anct.gouv.fr?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
};

export const EditLieuAction = ({ lieuId, lieuNom, lieuUrl }: EditLieuActionProps) => (
  <EditLieuModal>
    {({ titleId }) => (
      <LieuEditChoices
        titleId={titleId}
        lieuId={lieuId}
        reportAction={
          <ButtonLink href={reportHref({ lieuNom, lieuUrl })} kind='btn-outline' color='btn-primary'>
            Signaler une erreur
          </ButtonLink>
        }
      />
    )}
  </EditLieuModal>
);
