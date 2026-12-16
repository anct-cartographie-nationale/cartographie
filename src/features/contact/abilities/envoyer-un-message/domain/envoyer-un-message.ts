import { type Result, success } from '@/libraries/result';
import type { DemandeDeContact } from './demande-de-contact';
import { type MessageALEquipe, messageALEquipe } from './message-a-l-equipe';
import type { EnvoyerUnMessagePorts } from './ports';

export const envoyerUnMessage =
  ({ envoyerLeMessage }: EnvoyerUnMessagePorts) =>
  async ({
    demande,
    maintenant
  }: {
    readonly demande: DemandeDeContact;
    readonly maintenant: Date;
  }): Promise<Result<MessageALEquipe, never>> => {
    const message = messageALEquipe(demande, maintenant);

    await envoyerLeMessage(message);

    return success(message);
  };
