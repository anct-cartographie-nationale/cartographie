import { describe, expect, it } from 'vitest';
import { programmerUnEnvoi } from './programmer-un-envoi.adapter';

const DELAI = 5;

const apres = (delai: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, delai));

const minuteriesActives = (): number => process.getActiveResourcesInfo().filter((nom) => nom === 'Timeout').length;

const journal = () => {
  const envois: string[] = [];
  return {
    envois,
    envoyer: () => {
      envois.push('envoi');
      return Promise.resolve();
    }
  };
};

describe('programmer un envoi', () => {
  it('should wait for the end of the delay', () => {
    const { envois, envoyer } = journal();

    programmerUnEnvoi(envoyer, DELAI);

    expect(envois).toEqual([]);
  });

  it('should send once the delay is over', async () => {
    const { envois, envoyer } = journal();

    programmerUnEnvoi(envoyer, DELAI);
    await apres(DELAI * 4);

    expect(envois).toEqual(['envoi']);
  });

  it('should send nothing once cancelled', async () => {
    const { envois, envoyer } = journal();

    programmerUnEnvoi(envoyer, DELAI)();
    await apres(DELAI * 4);

    expect(envois).toEqual([]);
  });

  it('should not keep the server alive', () => {
    const avant = minuteriesActives();

    programmerUnEnvoi(journal().envoyer, DELAI);

    expect(minuteriesActives()).toBe(avant);
  });
});
