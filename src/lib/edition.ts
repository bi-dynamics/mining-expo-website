/**
 * The edition of the Mining Expo & Conference that the current-event pages
 * are about: home, navigation, both programmes, registration, floor plans,
 * exhibitors, speakers and presentations.
 *
 * At each yearly rollover, update these together with the new edition's
 * event platform slug in eventApi.ts. The previous edition's presentations,
 * exhibitors and floor plans then show under Past Events.
 */
export const EDITION_YEAR = 2027;

export interface EditionDay {
  date: string;
  /** Public opening and closing times. */
  hours: string;
  finalDay?: boolean;
}

export const EDITION_DAYS: EditionDay[] = [
  { date: "Tuesday, 3 August 2027", hours: "07h30 - 19h00" },
  { date: "Wednesday, 4 August 2027", hours: "12h00 - 19h00" },
  { date: "Thursday, 5 August 2027", hours: "08h00 - 17h30", finalDay: true },
];
