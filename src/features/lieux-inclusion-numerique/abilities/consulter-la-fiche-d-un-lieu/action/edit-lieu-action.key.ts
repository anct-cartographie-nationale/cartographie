import { keyFor } from 'piqure';
import type { FC } from 'react';

export type EditLieuActionProps = {
  lieuId: string;
  lieuNom: string;
  lieuUrl: string;
};

export const EDIT_LIEU_ACTION = keyFor<FC<EditLieuActionProps>>('edit-lieu-action');
