import { db } from './db';

/**
 * The first-day tour: a few spotlights on the real Today screen that show where
 * everything is. Due after setup; also on request from Settings.
 */

const TOUR = 'tour';

export type TourState = 'due' | 'done';

export async function tourState(): Promise<TourState | undefined> {
  return (await db.meta.get(TOUR))?.value as TourState | undefined;
}

export async function markTourDue(): Promise<void> {
  await db.meta.put({ key: TOUR, value: 'due' });
}

export async function markTourDone(): Promise<void> {
  await db.meta.put({ key: TOUR, value: 'done' });
}
