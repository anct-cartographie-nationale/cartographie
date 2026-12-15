import { describe, expect, it } from 'vitest';
import {
  dateTimeFor,
  dayOfTheWeek,
  fermetureAffichee,
  firstDayOfTheWeek,
  getComment,
  isOpenNow,
  isOpenOn,
  lastDayOfTheWeek,
  type OpeningState,
  openingState,
  ouvertureAffichee,
  parseWeekOsmOpeningHours,
  semaineAffichee,
  type Time,
  WeekDay
} from './opening-hours.presenter';

const PARIS = 'Europe/Paris';

describe('horaires presenter', (): void => {
  it('should get time table opening hours from osm opening hours, open every working day', (): void => {
    const openingHours: string = 'Mo-Fr 09:00-12:00,14:00-18:30';
    const date: Date = new Date('2022-07-22T09:00:00.000Z');

    const timeTableOpeningHours = parseWeekOsmOpeningHours(date, PARIS)(openingHours);

    expect(timeTableOpeningHours).toStrictEqual({
      [WeekDay.Monday]: [
        { start: '09:00', end: '12:00', startAM: true },
        { start: '14:00', end: '18:30', startAM: false }
      ],
      [WeekDay.Tuesday]: [
        { start: '09:00', end: '12:00', startAM: true },
        { start: '14:00', end: '18:30', startAM: false }
      ],
      [WeekDay.Wednesday]: [
        { start: '09:00', end: '12:00', startAM: true },
        { start: '14:00', end: '18:30', startAM: false }
      ],
      [WeekDay.Thursday]: [
        { start: '09:00', end: '12:00', startAM: true },
        { start: '14:00', end: '18:30', startAM: false }
      ],
      [WeekDay.Friday]: [
        { start: '09:00', end: '12:00', startAM: true },
        { start: '14:00', end: '18:30', startAM: false }
      ],
      [WeekDay.Saturday]: [],
      [WeekDay.Sunday]: []
    });
  });

  it('should get time table opening hours from osm opening hours, open every day', (): void => {
    const openingHours: string = 'Mo-Su 09:00-12:00,14:00-18:30';
    const date: Date = new Date('2022-07-22T09:00:00.000Z');

    const timeTableOpeningHours = parseWeekOsmOpeningHours(date, PARIS)(openingHours);

    expect(timeTableOpeningHours).toStrictEqual({
      [WeekDay.Monday]: [
        { start: '09:00', end: '12:00', startAM: true },
        { start: '14:00', end: '18:30', startAM: false }
      ],
      [WeekDay.Tuesday]: [
        { start: '09:00', end: '12:00', startAM: true },
        { start: '14:00', end: '18:30', startAM: false }
      ],
      [WeekDay.Wednesday]: [
        { start: '09:00', end: '12:00', startAM: true },
        { start: '14:00', end: '18:30', startAM: false }
      ],
      [WeekDay.Thursday]: [
        { start: '09:00', end: '12:00', startAM: true },
        { start: '14:00', end: '18:30', startAM: false }
      ],
      [WeekDay.Friday]: [
        { start: '09:00', end: '12:00', startAM: true },
        { start: '14:00', end: '18:30', startAM: false }
      ],
      [WeekDay.Saturday]: [
        { start: '09:00', end: '12:00', startAM: true },
        { start: '14:00', end: '18:30', startAM: false }
      ],
      [WeekDay.Sunday]: [
        { start: '09:00', end: '12:00', startAM: true },
        { start: '14:00', end: '18:30', startAM: false }
      ]
    });
  });

  it('should not get time table opening hours from osm opening hours when osm opening hours is not formatted properly', (): void => {
    const openingHours: string = 'Mo-AM 09:00-12:00,14:00-18:30';
    const date: Date = new Date('2022-07-22T09:00:00.000Z');

    const timeTableOpeningHours = parseWeekOsmOpeningHours(date, PARIS)(openingHours);

    expect(timeTableOpeningHours).toStrictEqual(undefined);
  });

  it('should get horaires for odd week', (): void => {
    const openingHours: string = 'week 1-53/2 Mo 09:30-12:30,13:30-15:30; PH off';
    const date: Date = new Date('2022-07-22T09:00:00.000Z');

    const timeTableOpeningHours = parseWeekOsmOpeningHours(date, PARIS)(openingHours);

    expect(timeTableOpeningHours).toStrictEqual({
      [WeekDay.Monday]: [
        { start: '09:30', end: '12:30', startAM: true },
        { start: '13:30', end: '15:30', startAM: false }
      ],
      [WeekDay.Tuesday]: [],
      [WeekDay.Wednesday]: [],
      [WeekDay.Thursday]: [],
      [WeekDay.Friday]: [],
      [WeekDay.Saturday]: [],
      [WeekDay.Sunday]: []
    });
  });

  it('should get horaires full closed if we are in even week', (): void => {
    const openingHours: string = 'week 1-53/2 Mo 09:30-12:30,13:30-15:30; PH off';
    const date: Date = new Date('2022-07-29T09:00:00.000Z');

    const timeTableOpeningHours = parseWeekOsmOpeningHours(date, PARIS)(openingHours);

    expect(timeTableOpeningHours).toStrictEqual({
      [WeekDay.Monday]: [],
      [WeekDay.Tuesday]: [],
      [WeekDay.Wednesday]: [],
      [WeekDay.Thursday]: [],
      [WeekDay.Friday]: [],
      [WeekDay.Saturday]: [],
      [WeekDay.Sunday]: []
    });
  });

  it('should get open state', (): void => {
    const openingHours: string = 'Mo-Fr 09:00-12:00,14:00-18:30; Sa 08:30-12:00';
    const date: Date = new Date('2022-07-22T09:00:00.000Z');

    const status: OpeningState | undefined = openingState(date, PARIS)(openingHours);

    expect(status).toStrictEqual({ isOpen: true, time: '12:00' });
  });

  it('should get closed state, open today', (): void => {
    const openingHours: string = 'Mo-Fr 09:00-12:00,14:00-18:30; Sa 08:30-12:00';
    const date: Date = new Date('2022-07-22T06:00:00.000Z');

    const status: OpeningState | undefined = openingState(date, PARIS)(openingHours);

    expect(status).toStrictEqual({ isOpen: false, today: true, day: WeekDay.Friday, time: '09:00' });
  });

  it('should get closed state, open monday', (): void => {
    const openingHours: string = 'Mo-Fr 09:00-12:00,14:00-18:30; Sa 08:30-12:00';
    const date: Date = new Date('2022-07-24T01:00:00.000Z');

    const status: OpeningState | undefined = openingState(date, PARIS)(openingHours);

    expect(status).toStrictEqual({ isOpen: false, today: false, day: WeekDay.Monday, time: '09:00' });
  });

  it('should get the comment when opening hours depend on it', (): void => {
    const openingHours: string = 'Mo-Sa 09:00-12:00,12:15-19:00 "Sur rendez-vous uniquement"';
    const date: Date = new Date('2026-11-25T10:37:00.000Z');

    const status: OpeningState | undefined = openingState(date, PARIS)(openingHours);

    expect(status).toStrictEqual({ comment: 'Sur rendez-vous uniquement' });
  });

  it('should get closed state with the comment of the next opening', (): void => {
    const openingHours: string = 'Mo-Sa 09:00-12:00,12:15-19:00 "Sur rendez-vous uniquement"';
    const date: Date = new Date('2026-11-25T11:05:00.000Z');

    const status: OpeningState | undefined = openingState(date, PARIS)(openingHours);

    expect(status).toStrictEqual({
      isOpen: false,
      today: true,
      day: WeekDay.Wednesday,
      time: '12:15',
      comment: 'Sur rendez-vous uniquement'
    });
  });

  it('should get undefined state when opening hours are unknown without comment', (): void => {
    const openingHours: string = 'Mo-Sa 09:00-12:00 unknown';
    const date: Date = new Date('2026-11-25T10:37:00.000Z');

    const status: OpeningState | undefined = openingState(date, PARIS)(openingHours);

    expect(status).toBeUndefined();
  });

  it('should get undefined state one opening hours parse error', (): void => {
    const openingHours: string = 'Mo-AM 09:00-12:00,14:00-18:30; Sa 08:30-12:00';
    const date: Date = new Date('2022-07-22T11:30:00.000Z');

    const status: OpeningState | undefined = openingState(date, PARIS)(openingHours);

    expect(status).toBeUndefined();
  });

  it('should get is open state for date and time', (): void => {
    const isOpenResult: boolean = isOpenNow(
      new Date('2022-07-22T09:00:00.000Z'),
      PARIS
    )('Mo-Fr 09:00-12:00,14:00-18:30; Sa 08:30-12:00');

    expect(isOpenResult).toStrictEqual(true);
  });

  it('should get first day of the week', (): void => {
    const date: Date = new Date(2023, 2, 3, 17, 2, 8, 686);

    const mondayDate: Date = firstDayOfTheWeek(date);

    expect(mondayDate).toStrictEqual(new Date(2023, 1, 27, 17, 2, 8, 686));
  });

  it('should get last day of the week', (): void => {
    const date: Date = new Date(2023, 2, 3, 17, 2, 8, 686);

    const sundayDate: Date = lastDayOfTheWeek(date);

    expect(sundayDate).toStrictEqual(new Date(2023, 2, 5, 17, 2, 8, 686));
  });

  it('should get specified day of the week', (): void => {
    const date: Date = new Date(2023, 2, 3, 17, 2, 8, 686);

    const wednesdayDate: Date = dayOfTheWeek(date, WeekDay.Wednesday);

    expect(wednesdayDate).toStrictEqual(new Date(2023, 2, 1, 17, 2, 8, 686));
  });

  it('should be open on wednesday between 18:00 and 18:30', (): void => {
    const date: Date = new Date('2023-02-27T14:45:18.276Z');
    const horairesOSM: string = 'Mo-Fr 09:00-12:00,14:00-18:30; Sa 08:30-12:00';
    const startTime: Time = '18:00';
    const endTime: Time = '18:30';

    const isOpenResult: boolean = isOpenOn(date, PARIS)(horairesOSM, WeekDay.Wednesday, startTime, endTime);

    expect(isOpenResult).toBe(true);
  });

  it('should not be open on wednesday between 12:30 and 13:30', (): void => {
    const date: Date = new Date('2023-03-07T17:02:08.686Z');
    const horairesOSM: string = 'Mo-Fr 09:00-12:00,14:00-18:30; Sa 08:30-12:00';
    const startTime: Time = '12:30';
    const endTime: Time = '13:30';

    const isOpenResult: boolean = isOpenOn(date, PARIS)(horairesOSM, WeekDay.Wednesday, startTime, endTime);

    expect(isOpenResult).toBe(false);
  });

  it('should not be open on sunday', (): void => {
    const date: Date = new Date('2023-03-07T17:02:08.686Z');
    const horairesOSM: string = 'Mo-Fr 09:00-12:00,14:00-18:30; Sa 08:30-12:00';

    const isOpenResult: boolean = isOpenOn(date, PARIS)(horairesOSM, WeekDay.Sunday);

    expect(isOpenResult).toBe(false);
  });

  it('should be open on tuesday', (): void => {
    const date: Date = new Date('2023-03-07T17:02:08.686Z');
    const horairesOSM: string = 'Mo-Fr 09:00-12:00,14:00-18:30; Sa 08:30-12:00';

    const isOpenResult: boolean = isOpenOn(date, PARIS)(horairesOSM, WeekDay.Tuesday);

    expect(isOpenResult).toBe(true);
  });

  it('should get date time for specified day at 12:30', (): void => {
    const date: Date = new Date(2023, 2, 7, 17, 2, 8, 686);
    const time: Time = '12:30';

    const dateTime: Date = dateTimeFor(date)(WeekDay.Wednesday, time);

    expect(dateTime).toStrictEqual(new Date(2023, 2, 8, 12, 30));
  });

  it('should not get any opening hours comment', () => {
    const openingHours: string = 'Mo-Fr 09:00-12:00,14:00-18:30; Sa 08:30-12:00';

    const comment: string | undefined = getComment(openingHours);

    expect(comment).toBeUndefined();
  });

  it('should get opening hours comment', () => {
    const openingHours: string =
      'Mo-Fr 09:00-12:00,14:00-18:30; Sa 08:30-12:00; "Opening hours are available under reservation only"';

    const comment: string | undefined = getComment(openingHours);

    expect(comment).toStrictEqual('Opening hours are available under reservation only');
  });

  it('should get undefined state without opening hours', (): void => {
    const status: OpeningState | undefined = openingState(new Date('2022-07-22T09:00:00.000Z'), PARIS)(undefined);

    expect(status).toBeUndefined();
  });

  it('should get closed state without next opening when always closed', (): void => {
    const status: OpeningState | undefined = openingState(new Date('2022-07-22T09:00:00.000Z'), PARIS)('off');

    expect(status).toStrictEqual({ isOpen: false, today: false, day: WeekDay.Sunday, time: undefined });
  });

  it('should not be open now when opening hours are not formatted properly', (): void => {
    const isOpenResult: boolean = isOpenNow(new Date('2022-07-22T09:00:00.000Z'), PARIS)('Mo-AM 09:00-12:00');

    expect(isOpenResult).toBe(false);
  });

  it('should not be open on a day when opening hours are not formatted properly', (): void => {
    const isOpenResult: boolean = isOpenOn(new Date('2023-03-07T17:02:08.686Z'), PARIS)('Mo-AM 09:00-12:00', WeekDay.Monday);

    expect(isOpenResult).toBe(false);
  });

  it('should not get any comment without opening hours', () => {
    const comment: string | undefined = getComment('');

    expect(comment).toBeUndefined();
  });

  it('should not get any comment when opening hours are not formatted properly', () => {
    const comment: string | undefined = getComment('Mo-AM 09:00-12:00');

    expect(comment).toBeUndefined();
  });

  it('should not get time table opening hours without osm opening hours', (): void => {
    const timeTableOpeningHours = parseWeekOsmOpeningHours(new Date('2022-07-22T09:00:00.000Z'), PARIS)(undefined);

    expect(timeTableOpeningHours).toBeUndefined();
  });

  it('should get the monday before a sunday as first day of the week', (): void => {
    const date: Date = new Date(2023, 2, 5, 10, 0);

    const mondayDate: Date = firstDayOfTheWeek(date);

    expect(mondayDate).toStrictEqual(new Date(2023, 1, 27, 10, 0));
  });

  it('should get open state at 09:15 in La Reunion while it is 06:15 in Paris', (): void => {
    const status: OpeningState | undefined = openingState(
      new Date('2026-12-15T05:15:00Z'),
      'Indian/Reunion'
    )('Mo-Fr 08:30-12:00');

    expect(status).toStrictEqual({ isOpen: true, time: '12:00' });
  });

  it('should get closed state at 06:15 in Paris for a metropolitan lieu at the same instant', (): void => {
    const status: OpeningState | undefined = openingState(new Date('2026-12-15T05:15:00Z'), PARIS)('Mo-Fr 08:30-12:00');

    expect(status).toStrictEqual({ isOpen: false, today: true, day: WeekDay.Tuesday, time: '08:30' });
  });

  it('should get open state at 17:15 in Martinique while it is 22:15 in Paris', (): void => {
    const status: OpeningState | undefined = openingState(
      new Date('2026-12-15T21:15:00Z'),
      'America/Martinique'
    )('Mo-Fr 14:00-18:00');

    expect(status).toStrictEqual({ isOpen: true, time: '18:00' });
  });

  it('should get open state at 17:15 in Guadeloupe while it is 22:15 in Paris', (): void => {
    const status: OpeningState | undefined = openingState(
      new Date('2026-12-15T21:15:00Z'),
      'America/Guadeloupe'
    )('Mo-Fr 14:00-18:00');

    expect(status).toStrictEqual({ isOpen: true, time: '18:00' });
  });

  it('should get closed state at 05:15 in Guyane while it is 09:15 in Paris', (): void => {
    const status: OpeningState | undefined = openingState(
      new Date('2026-12-15T08:15:00Z'),
      'America/Cayenne'
    )('Mo-Fr 08:00-12:00');

    expect(status).toStrictEqual({ isOpen: false, today: true, day: WeekDay.Tuesday, time: '08:00' });
  });

  it('should get open state at 09:30 in Paris on the monday after the switch to summer time', (): void => {
    const status: OpeningState | undefined = openingState(new Date('2026-03-30T07:30:00Z'), PARIS)('Mo-Fr 09:00-12:00');

    expect(status).toStrictEqual({ isOpen: true, time: '12:00' });
  });

  it('should get open state at 10:30 in Paris on the sunday of the switch to summer time', (): void => {
    const status: OpeningState | undefined = openingState(new Date('2026-03-29T08:30:00Z'), PARIS)('Su 10:00-12:00');

    expect(status).toStrictEqual({ isOpen: true, time: '12:00' });
  });

  it('should get closed state at 08:30 in Paris on the monday after the switch to winter time', (): void => {
    const status: OpeningState | undefined = openingState(new Date('2026-10-26T07:30:00Z'), PARIS)('Mo-Fr 09:00-12:00');

    expect(status).toStrictEqual({ isOpen: false, today: true, day: WeekDay.Monday, time: '09:00' });
  });

  it('should get open state at 10:30 in Paris on the sunday of the switch to winter time', (): void => {
    const status: OpeningState | undefined = openingState(new Date('2026-10-25T09:30:00Z'), PARIS)('Su 10:00-12:00');

    expect(status).toStrictEqual({ isOpen: true, time: '12:00' });
  });

  it('should get the week of La Reunion when it is already monday there and still sunday in Paris', (): void => {
    const timeTableOpeningHours = parseWeekOsmOpeningHours(
      new Date('2026-12-13T21:00:00Z'),
      'Indian/Reunion'
    )('Mo-Fr 09:00-12:00; 2026 Dec 14 off');

    expect(timeTableOpeningHours).toStrictEqual({
      [WeekDay.Monday]: [],
      [WeekDay.Tuesday]: [{ start: '09:00', end: '12:00', startAM: true }],
      [WeekDay.Wednesday]: [{ start: '09:00', end: '12:00', startAM: true }],
      [WeekDay.Thursday]: [{ start: '09:00', end: '12:00', startAM: true }],
      [WeekDay.Friday]: [{ start: '09:00', end: '12:00', startAM: true }],
      [WeekDay.Saturday]: [],
      [WeekDay.Sunday]: []
    });
  });

  it('should get the week of Paris when it is still sunday there', (): void => {
    const timeTableOpeningHours = parseWeekOsmOpeningHours(
      new Date('2026-12-13T21:00:00Z'),
      PARIS
    )('Mo-Fr 09:00-12:00; 2026 Dec 14 off');

    expect(timeTableOpeningHours).toStrictEqual({
      [WeekDay.Monday]: [{ start: '09:00', end: '12:00', startAM: true }],
      [WeekDay.Tuesday]: [{ start: '09:00', end: '12:00', startAM: true }],
      [WeekDay.Wednesday]: [{ start: '09:00', end: '12:00', startAM: true }],
      [WeekDay.Thursday]: [{ start: '09:00', end: '12:00', startAM: true }],
      [WeekDay.Friday]: [{ start: '09:00', end: '12:00', startAM: true }],
      [WeekDay.Saturday]: [],
      [WeekDay.Sunday]: []
    });
  });

  it('should be open now at 09:15 in La Reunion', (): void => {
    const isOpenResult: boolean = isOpenNow(new Date('2026-12-15T05:15:00Z'), 'Indian/Reunion')('Mo-Fr 08:30-12:00');

    expect(isOpenResult).toBe(true);
  });

  it('should be open on the saturday of the week of La Reunion when it is still the previous week in Paris', (): void => {
    const isOpenResult: boolean = isOpenOn(new Date('2026-12-13T21:00:00Z'), 'Indian/Reunion')(
      '2026 Dec 19 09:00-12:00',
      WeekDay.Saturday
    );

    expect(isOpenResult).toBe(true);
  });
});

const SEMAINE_FERMEE = {
  [WeekDay.Monday]: [],
  [WeekDay.Tuesday]: [],
  [WeekDay.Wednesday]: [],
  [WeekDay.Thursday]: [],
  [WeekDay.Friday]: [],
  [WeekDay.Saturday]: [],
  [WeekDay.Sunday]: []
};

describe('affichage des horaires', (): void => {
  it('should display the morning, the afternoon and the full days of the week from monday', (): void => {
    expect(
      semaineAffichee({
        ...SEMAINE_FERMEE,
        [WeekDay.Monday]: [{ start: '09:00', end: '12:00', startAM: true }],
        [WeekDay.Tuesday]: [{ start: '14:00', end: '18:30', startAM: false }],
        [WeekDay.Wednesday]: [
          { start: '09:00', end: '12:00', startAM: true },
          { start: '14:00', end: '18:30', startAM: false }
        ]
      })
    ).toStrictEqual([
      { jour: 'Lun.', journee: { type: 'demi-journees', matin: '09h00 – 12h00', apresMidi: undefined } },
      { jour: 'Mar.', journee: { type: 'demi-journees', matin: undefined, apresMidi: '14h00 – 18h30' } },
      { jour: 'Mer.', journee: { type: 'plages', plages: ['09h00 – 12h00', '14h00 – 18h30'] } },
      { jour: 'Jeu.', journee: { type: 'demi-journees', matin: undefined, apresMidi: undefined } },
      { jour: 'Ven.', journee: { type: 'demi-journees', matin: undefined, apresMidi: undefined } },
      { jour: 'Sam.', journee: { type: 'demi-journees', matin: undefined, apresMidi: undefined } },
      { jour: 'Dim.', journee: { type: 'demi-journees', matin: undefined, apresMidi: undefined } }
    ]);
  });

  it('should display the closing time', (): void => {
    expect(fermetureAffichee({ isOpen: true, time: '12:00' })).toBe('Ferme à 12:00');
  });

  it('should not display the closing time when it is unknown', (): void => {
    expect(fermetureAffichee({ isOpen: true, time: undefined })).toBeUndefined();
  });

  it('should display an opening later today', (): void => {
    expect(ouvertureAffichee({ isOpen: false, today: true, day: WeekDay.Monday, time: '14:00' })).toBe(
      'Ouvre aujourd’hui à 14:00'
    );
  });

  it('should display the day of an opening on another day', (): void => {
    expect(ouvertureAffichee({ isOpen: false, today: false, day: WeekDay.Saturday, time: '09:00' })).toBe(
      'Ouvre samedi à 09:00'
    );
  });

  it('should display the comment of the next opening', (): void => {
    expect(
      ouvertureAffichee({ isOpen: false, today: false, day: WeekDay.Sunday, time: '10:00', comment: 'Sur rendez-vous' })
    ).toBe('Ouvre dimanche à 10:00 (Sur rendez-vous)');
  });

  it('should not display an opening when it is unknown', (): void => {
    expect(ouvertureAffichee({ isOpen: false, today: false, day: WeekDay.Sunday, time: undefined })).toBeUndefined();
  });
});
