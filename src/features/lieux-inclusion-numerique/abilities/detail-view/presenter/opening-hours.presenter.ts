import { endOfDay, format, isSameDay, set, setDay, startOfDay } from 'date-fns';
import { toZonedTime } from 'date-fns-tz';
import OpeningHours from 'opening_hours';

type Digit = `${0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9}`;

export type Time = `${0 | 1 | 2}${Digit}:${0 | 1 | 2 | 3 | 4 | 5}${Digit}`;

export const WeekDay = {
  Sunday: 0,
  Monday: 1,
  Tuesday: 2,
  Wednesday: 3,
  Thursday: 4,
  Friday: 5,
  Saturday: 6
} as const;

export type WeekDay = (typeof WeekDay)[keyof typeof WeekDay];

export type WeekOpeingHours = {
  [day in WeekDay]: { start: Time; end: Time; startAM: boolean }[];
};

const heureDuLieu = (maintenant: Date, fuseauHoraire: string): Date => toZonedTime(maintenant, fuseauHoraire);

export const dayOfTheWeek = (date: Date, weekDay: WeekDay): Date => setDay(date, weekDay, { weekStartsOn: WeekDay.Monday });

const DEBUT_DES_MINUTES = 3;

const FIN_DES_MINUTES = 5;

const MIDI = 12;

const timeParts = (time: Time): { hours: number; minutes: number } => ({
  hours: Number(time.slice(0, 2)),
  minutes: Number(time.slice(DEBUT_DES_MINUTES, FIN_DES_MINUTES))
});

export const dateTimeFor =
  (date: Date) =>
  (weekDay: WeekDay, time: Time): Date =>
    set(dayOfTheWeek(startOfDay(date), weekDay), timeParts(time));

const formatHour = (date: Date): Time => format(date, 'HH:mm') as Time;

const appendTimeTableInterval = (
  timeTableOpeningHours: WeekOpeingHours,
  intervalStart: Date,
  intervalEnd: Date,
  weekDay: WeekDay
) => ({
  ...timeTableOpeningHours,
  [weekDay]: [
    ...timeTableOpeningHours[weekDay],
    {
      start: formatHour(intervalStart),
      end: formatHour(intervalEnd),
      startAM: intervalStart.getHours() < MIDI
    }
  ]
});

export const firstDayOfTheWeek = (date: Date): Date => dayOfTheWeek(date, WeekDay.Monday);

export const lastDayOfTheWeek = (date: Date): Date => dayOfTheWeek(date, WeekDay.Sunday);

const initialTimeTableOpeningHours: WeekOpeingHours = {
  [WeekDay.Monday]: [],
  [WeekDay.Tuesday]: [],
  [WeekDay.Wednesday]: [],
  [WeekDay.Thursday]: [],
  [WeekDay.Friday]: [],
  [WeekDay.Saturday]: [],
  [WeekDay.Sunday]: []
};

export const parseWeekOsmOpeningHours =
  (maintenant: Date, fuseauHoraire: string) =>
  (horairesOSM?: string): WeekOpeingHours | undefined => {
    const date = heureDuLieu(maintenant, fuseauHoraire);
    try {
      return horairesOSM
        ? new OpeningHours(horairesOSM, null)
            .getOpenIntervals(startOfDay(firstDayOfTheWeek(date)), endOfDay(lastDayOfTheWeek(date)))
            .reduce(
              (
                timeTableOpeningHours: WeekOpeingHours,
                [intervalStart, intervalEnd]: [Date, Date, boolean, string | undefined]
              ): WeekOpeingHours =>
                appendTimeTableInterval(timeTableOpeningHours, intervalStart, intervalEnd, intervalStart.getDay() as WeekDay),
              initialTimeTableOpeningHours
            )
        : undefined;
    } catch {
      return;
    }
  };

type OpenState = {
  isOpen: true;
  time: Time | undefined;
};

type CloseState = {
  isOpen: false;
  today: boolean;
  day: WeekDay;
  time: Time | undefined;
  comment?: string;
};

type CommentState = {
  comment: string;
};

export type OpeningState = OpenState | CloseState | CommentState;

const formatOptionalHour = (date?: Date): Time | undefined => (date ? formatHour(date) : undefined);

const commentState = (openingHours: OpeningHours, date?: Date): CommentState | undefined => {
  const comment = date && openingHours.getUnknown(date) ? openingHours.getComment(date) : undefined;
  return comment ? { comment } : undefined;
};

const closeState = (openingHours: OpeningHours, date: Date, nextChange?: Date): CloseState => ({
  isOpen: false,
  today: nextChange != null && isSameDay(date, nextChange),
  day: (nextChange?.getDay() as WeekDay | undefined) ?? WeekDay.Sunday,
  time: formatOptionalHour(nextChange),
  ...commentState(openingHours, nextChange)
});

const openState = (openingHours: OpeningHours, date: Date): OpenState => ({
  isOpen: true,
  time: formatOptionalHour(openingHours.getNextChange(date))
});

const stateAt = (openingHours: OpeningHours, date: Date): OpeningState | undefined => {
  if (openingHours.getUnknown(date)) {
    return commentState(openingHours, date);
  }
  return openingHours.getState(date)
    ? openState(openingHours, date)
    : closeState(openingHours, date, openingHours.getNextChange(date));
};

export const openingState =
  (maintenant: Date, fuseauHoraire: string) =>
  (horairesOSM?: string): OpeningState | undefined => {
    if (!horairesOSM) {
      return;
    }

    try {
      return stateAt(new OpeningHours(horairesOSM), heureDuLieu(maintenant, fuseauHoraire));
    } catch {
      return;
    }
  };

export const isOpenNow =
  (maintenant: Date, fuseauHoraire: string) =>
  (horairesOSM: string): boolean => {
    try {
      return new OpeningHours(horairesOSM).getState(heureDuLieu(maintenant, fuseauHoraire));
    } catch {
      return false;
    }
  };

export const isOpenOn =
  (maintenant: Date, fuseauHoraire: string) =>
  (horairesOSM: string, day: WeekDay, start: Time = '00:00', end: Time = '23:59'): boolean => {
    const date = heureDuLieu(maintenant, fuseauHoraire);
    try {
      return (
        new OpeningHours(horairesOSM).getOpenIntervals(dateTimeFor(date)(day, start), dateTimeFor(date)(day, end)).length > 0
      );
    } catch {
      return false;
    }
  };

export const getComment = (horairesOSM: string): string | undefined => {
  try {
    return horairesOSM ? new OpeningHours(horairesOSM).getComment() : undefined;
  } catch {
    return;
  }
};
