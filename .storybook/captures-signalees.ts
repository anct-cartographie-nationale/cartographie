export type Signalement = 'ecarts' | 'sansReference';

type Signalees = Partial<Record<Signalement, readonly string[]>>;

export const capturesSignalees = (meta: object, signalement: Signalement): readonly string[] =>
  (meta as Signalees)[signalement] ?? [];

export const signaler = (meta: object, signalement: Signalement, capture: string) =>
  Object.assign(meta, { [signalement]: [...capturesSignalees(meta, signalement), capture] });
