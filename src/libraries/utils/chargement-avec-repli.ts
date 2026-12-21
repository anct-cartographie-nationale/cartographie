import type { ComponentType } from 'react';

export const chargementAvecRepli =
  <Props extends object>(
    charger: () => Promise<ComponentType<Props>>,
    Repli: ComponentType<Props>,
    signaler: (erreur: Error) => void
  ): (() => Promise<{ default: ComponentType<Props> }>) =>
  () =>
    charger().then(
      (Composant) => ({ default: Composant }),
      (erreur: unknown) => {
        signaler(erreur instanceof Error ? erreur : new Error(String(erreur)));
        return { default: Repli };
      }
    );
