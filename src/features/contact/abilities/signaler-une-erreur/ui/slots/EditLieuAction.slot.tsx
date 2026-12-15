'use client';

import { Button } from '@arckit/daisyui/primitives';
import { useState } from 'react';
import { EditLieuModal } from '../components/EditLieuModal';
import { LieuEditChoices } from '../components/LieuEditChoices';
import { LieuErrorReportForm } from '../forms/LieuErrorReportForm';

export type EditLieuActionProps = {
  lieuId: string;
  lieuNom: string;
  lieuUrl: string;
};

export const EditLieuAction = ({ lieuId, lieuNom, lieuUrl }: EditLieuActionProps) => {
  const [isReporting, setIsReporting] = useState(false);

  return (
    <EditLieuModal onClose={() => setIsReporting(false)}>
      {({ titleId, close }) =>
        isReporting ? (
          <LieuErrorReportForm
            titleId={titleId}
            lieuNom={lieuNom}
            lieuUrl={new URL(lieuUrl, window.location.origin).href}
            onBack={() => setIsReporting(false)}
            onSent={close}
          />
        ) : (
          <LieuEditChoices
            titleId={titleId}
            lieuId={lieuId}
            reportAction={
              <Button kind='btn-outline' color='btn-primary' onClick={() => setIsReporting(true)}>
                Signaler une erreur
              </Button>
            }
          />
        )
      }
    </EditLieuModal>
  );
};
