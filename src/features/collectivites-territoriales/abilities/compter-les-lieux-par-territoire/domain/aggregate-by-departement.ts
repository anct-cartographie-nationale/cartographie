import { getDepartementCodeFromInsee } from '@/libraries/collectivites';

const countOccurrences = (counts: Map<string, number>, code: string): Map<string, number> =>
  counts.set(code, (counts.get(code) ?? 0) + 1);

export const aggregateByDepartement = (codeInsees: string[]): Map<string, number> =>
  codeInsees.map(getDepartementCodeFromInsee).reduce(countOccurrences, new Map());
