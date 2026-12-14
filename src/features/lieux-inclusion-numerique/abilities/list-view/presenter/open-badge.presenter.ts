import { toZonedTime } from 'date-fns-tz';
import OpeningHours from 'opening_hours';

export const isOpenAt =
  (maintenant: Date, fuseauHoraire: string) =>
  (horaires: string): boolean => {
    try {
      return new OpeningHours(horaires).getState(toZonedTime(maintenant, fuseauHoraire));
    } catch {
      return false;
    }
  };
