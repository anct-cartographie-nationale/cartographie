import { cadrage } from '@/libraries/map';

type Position = ReturnType<typeof cadrage>;

type Ouverture = {
  territoire: Parameters<typeof cadrage>[0];
  positionImposee: Parameters<typeof cadrage>[1] | undefined;
  dernierePosition: Position | null;
  retourSurLaDernierePosition: boolean;
};

export const positionDeLaCarte = ({
  territoire,
  positionImposee,
  dernierePosition,
  retourSurLaDernierePosition
}: Ouverture): Position =>
  retourSurLaDernierePosition && dernierePosition ? dernierePosition : cadrage(territoire, positionImposee ?? {});
