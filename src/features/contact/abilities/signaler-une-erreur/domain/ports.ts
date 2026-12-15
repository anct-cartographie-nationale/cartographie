import type { SignalementALEquipe } from './signalement-a-l-equipe';

export type EnvoyerLeSignalement = (signalement: SignalementALEquipe) => Promise<void>;

export type SignalerUneErreurPorts = {
  readonly envoyerLeSignalement: EnvoyerLeSignalement;
};
