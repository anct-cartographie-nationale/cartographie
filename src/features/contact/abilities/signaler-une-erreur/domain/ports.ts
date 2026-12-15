import type { Signalement } from './signalement';

export type SignalerUneErreur = (signalement: Signalement) => Promise<void>;
