import type { ProgrammerUnEnvoi } from '../../domain/ports';

export const programmerUnEnvoi: ProgrammerUnEnvoi = (envoi, delai) => {
  const minuterie = setTimeout(() => envoi(new Date()), delai);
  minuterie.unref();
  return () => clearTimeout(minuterie);
};
