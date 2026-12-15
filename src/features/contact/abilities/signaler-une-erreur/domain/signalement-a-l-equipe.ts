import type { Courriel } from '../../../domain/courriel';
import type { Signalement } from './signalement';

export type SignalementALEquipe = {
  readonly objet: string;
  readonly repondreA?: Courriel;
  readonly signalement: Signalement;
};

export const signalementALEquipe = (signalement: Signalement): SignalementALEquipe => ({
  objet: `[Cartographie] Erreur signalée — ${signalement.lieuNom}`,
  ...(signalement.email ? { repondreA: signalement.email } : {}),
  signalement
});
