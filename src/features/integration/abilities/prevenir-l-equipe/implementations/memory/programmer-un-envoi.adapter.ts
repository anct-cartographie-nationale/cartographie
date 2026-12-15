import type { ProgrammerUnEnvoi } from '../../domain/ports';

export const programmerUnEnvoi: ProgrammerUnEnvoi = (envoi, delai) => {
  const minuterie = setTimeout(envoi, delai);
  minuterie.unref();
  return () => clearTimeout(minuterie);
};
