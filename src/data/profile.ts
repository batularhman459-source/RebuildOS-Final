import { daysBetween } from '../core/day';
import { LATEST_RELEASE } from '../core/firstWeek';
import type { DayKey } from '../core/types';
import { db } from './db';

/** The person's name, the first-week guide and "What's new". Kept in the meta store (and backups). */

const NAME = 'name';
const STARTED = 'startedDay';
const TIP_DISMISSED = 'tipDismissedDay';
const SEEN_RELEASE = 'seenRelease';

export async function getName(): Promise<string> {
  return ((await db.meta.get(NAME))?.value as string | undefined) ?? '';
}

export async function setName(name: string): Promise<void> {
  const clean = name.trim().slice(0, 40);
  if (clean) await db.meta.put({ key: NAME, value: clean });
  else await db.meta.delete(NAME);
}

/** Remember the first day of use (setup), for the first-week guide. New people also start up to date with "What's new". */
export async function markStarted(day: DayKey): Promise<void> {
  if (!(await db.meta.get(STARTED))) await db.meta.put({ key: STARTED, value: day });
  if (!(await db.meta.get(SEEN_RELEASE))) await db.meta.put({ key: SEEN_RELEASE, value: LATEST_RELEASE });
}

/** Which day of use today is (1 = the first day), if we know when they started. */
export async function dayOfUse(today: DayKey): Promise<number | undefined> {
  const started = (await db.meta.get(STARTED))?.value as DayKey | undefined;
  return started ? daysBetween(started, today) + 1 : undefined;
}

export async function tipDismissedOn(): Promise<DayKey | undefined> {
  return (await db.meta.get(TIP_DISMISSED))?.value as DayKey | undefined;
}

export async function dismissTip(day: DayKey): Promise<void> {
  await db.meta.put({ key: TIP_DISMISSED, value: day });
}

/** The last "What's new" this person saw; undefined for people from before it existed. */
export async function seenRelease(): Promise<number | undefined> {
  return (await db.meta.get(SEEN_RELEASE))?.value as number | undefined;
}

export async function markReleaseSeen(): Promise<void> {
  await db.meta.put({ key: SEEN_RELEASE, value: LATEST_RELEASE });
}
