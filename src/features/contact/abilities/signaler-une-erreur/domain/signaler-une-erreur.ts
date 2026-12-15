import { type Result, success } from '@/libraries/result';
import type { SignalerUneErreurPorts } from './ports';
import type { Signalement } from './signalement';
import { type SignalementALEquipe, signalementALEquipe } from './signalement-a-l-equipe';

export const signalerUneErreur =
  ({ envoyerLeSignalement }: SignalerUneErreurPorts) =>
  async ({ signalement }: { readonly signalement: Signalement }): Promise<Result<SignalementALEquipe, never>> => {
    const message = signalementALEquipe(signalement);

    await envoyerLeSignalement(message);

    return success(message);
  };
