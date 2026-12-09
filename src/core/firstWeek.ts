/**
 * The first week: one small tip a day for the first seven days, so new people find the
 * parts that make RebuildOS different without a manual. Pure.
 */

export interface Tip {
  title: string;
  text: string;
}

/** Day 1 is the day of setup. */
export const TIPS: Tip[] = [
  { title: 'Your first star', text: 'Mark your one thing as done today, and your sky gets its first star.' },
  { title: 'Okay days count', text: 'Not feeling it tomorrow? Answer “Okay”: you get a smaller version, and it still counts.' },
  { title: 'Every star is a day', text: 'Tap a star in your sky to see that day and write a few lines about it.' },
  { title: 'Rough days count too', text: 'On a rough day, answer “Rough”: three tiny things, and the day still counts.' },
  { title: 'Swipe to finish', text: 'Swipe a task to the right to finish it, or to the left to delete it.' },
  { title: 'Keep your sky safe', text: 'Your sky lives on this phone. Add RebuildOS to your home screen and save a backup in Settings.' },
  { title: 'Your first week', text: 'A weekly check-in takes two minutes: look back, then pick what comes first next week.' },
];

/** The tip for a day of the first week (1–7), or nothing after that. */
export function tipFor(dayOfUse: number): Tip | undefined {
  return dayOfUse >= 1 && dayOfUse <= TIPS.length ? TIPS[dayOfUse - 1] : undefined;
}

// ── What's new ────────────────────────────────────────────────────────────────

export interface Release {
  /** Increases with every release worth telling people about. */
  id: number;
  title: string;
  items: string[];
}

/** Newest first. Add an entry when something people would notice changes. */
export const RELEASES: Release[] = [
  {
    id: 4,
    title: 'A better start',
    items: [
      'Setup lets you add your own tasks and habits',
      'A short tour shows where everything is (Settings → Show me around)',
      'No weekly check-in on your very first day',
      'Smoother everywhere: pages slide like an iPhone app, sheets follow your finger, the sky moves without stutter',
    ],
  },
  {
    id: 3,
    title: 'Your first week',
    items: [
      'A short intro and a tip a day for new people',
      'Add your name in Settings, and the check-in greets you',
      'This “What’s new” screen after updates',
    ],
  },
  {
    id: 2,
    title: 'Feels more alive',
    items: [
      'Your star flies into the sky when the day counts',
      'Soft sounds (turn them off in Settings)',
      'Swipe a task right to finish it, left to delete it',
      'Hold the grip and drag to reorder goals and tasks',
    ],
  },
  {
    id: 1,
    title: 'One app',
    items: ['Everything in the same dark design', 'Undo after Done and deletes', 'Your sky, grouped by month, and shareable'],
  },
];

export const LATEST_RELEASE = RELEASES[0]!.id;

/**
 * Releases to show after an update: the ones newer than what this person last saw.
 * New people (who never saw one) get none; their intro covers it.
 */
export function unseenReleases(lastSeen: number | undefined): Release[] {
  if (lastSeen === undefined) return [];
  return RELEASES.filter((r) => r.id > lastSeen);
}
