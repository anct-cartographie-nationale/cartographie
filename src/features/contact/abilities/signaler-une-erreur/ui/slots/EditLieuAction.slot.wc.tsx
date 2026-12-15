'use client';

import { ButtonLink } from '@arckit/daisyui/primitives';
import type { EditLieuActionProps } from '@/shared/injection/keys/edit-lieu-action.key';
import { EditLieuModal } from '../components/EditLieuModal';
import { LieuEditChoices } from '../components/LieuEditChoices';
import { lieuErrorReportMailtoHref } from '../presenters/lieu-error-report-mailto.presenter';

export const EditLieuAction = ({ lieuId, lieuNom, lieuUrl }: EditLieuActionProps) => (
  <EditLieuModal>
    {({ titleId }) => (
      <LieuEditChoices
        titleId={titleId}
        lieuId={lieuId}
        reportAction={
          <ButtonLink href={lieuErrorReportMailtoHref({ lieuNom, lieuUrl })} kind='btn-outline' color='btn-primary'>
            Signaler une erreur
          </ButtonLink>
        }
      />
    )}
  </EditLieuModal>
);
