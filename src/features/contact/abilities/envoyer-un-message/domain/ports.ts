import type { MessageALEquipe } from './message-a-l-equipe';

export type EnvoyerLeMessage = (message: MessageALEquipe) => Promise<void>;

export type EnvoyerUnMessagePorts = {
  readonly envoyerLeMessage: EnvoyerLeMessage;
};
