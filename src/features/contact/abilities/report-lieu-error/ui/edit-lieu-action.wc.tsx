'use client';

import { ButtonLink } from '@arckit/daisyui/primitives';
import type { EditLieuActionProps } from '@/shared/injection/keys/edit-lieu-action.key';
import { lieuErrorReportMailtoHref } from '../presenter/lieu-error-report-mailto.presenter';
import { EditLieuModal } from './edit-lieu-modal';
import { LieuEditChoices } from './lieu-edit-choices';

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
