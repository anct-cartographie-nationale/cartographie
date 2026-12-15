import type { EchecDeSignalerUneErreur } from '../../action/signaler-une-erreur.key';

export const SIGNALER_UNE_ERREUR_ECHECS: Readonly<Record<EchecDeSignalerUneErreur, string>> = {
  'internal-error': 'Une erreur est survenue lors de l’envoi de votre signalement. Veuillez réessayer.'
};
