import type { EchecDEnvoyerUnMessage } from '../../action/envoyer-un-message.key';

export const ENVOYER_UN_MESSAGE_ECHECS: Readonly<Record<EchecDEnvoyerUnMessage, string>> = {
  'internal-error': "Une erreur est survenue lors de l'envoi de votre message. Veuillez réessayer."
};
