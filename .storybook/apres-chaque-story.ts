import { beforeEach, type RunnerTestCase } from 'vitest';
import { estUnEcartVisuel } from './ecart-visuel';

type Story = Readonly<RunnerTestCase>;

const enPanne = ({ result }: Story): boolean => result?.errors?.some((erreur) => !estUnEcartVisuel(erreur)) ?? false;

export const apresChaqueStory = (verifier: (story: Story) => Promise<void>) =>
  beforeEach(({ task, onTestFinished }) => {
    onTestFinished(async () => {
      if (enPanne(task)) {
        return;
      }
      await verifier(task);
    });
  });
