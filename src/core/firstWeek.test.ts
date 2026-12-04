import { describe, expect, it } from 'vitest';
import { LATEST_RELEASE, RELEASES, tipFor, TIPS, unseenReleases } from './firstWeek';

describe('first week', () => {
  it('has a tip for each of the first seven days, then stops', () => {
    expect(TIPS).toHaveLength(7);
    expect(tipFor(1)?.title).toBe('Your first star');
    expect(tipFor(7)).toBeDefined();
    expect(tipFor(8)).toBeUndefined();
    expect(tipFor(0)).toBeUndefined();
  });
});

describe('what’s new', () => {
  it('shows what changed since last time, newest first; new people see none', () => {
    expect(LATEST_RELEASE).toBe(RELEASES[0]!.id);
    expect(unseenReleases(undefined)).toEqual([]);
    expect(unseenReleases(LATEST_RELEASE)).toEqual([]);
    expect(unseenReleases(1).map((r) => r.id)).toEqual(RELEASES.filter((r) => r.id > 1).map((r) => r.id));
  });

  it('keeps release ids unique and newest first', () => {
    const ids = RELEASES.map((r) => r.id);
    expect([...ids].sort((a, b) => b - a)).toEqual(ids);
    expect(new Set(ids).size).toBe(ids.length);
  });
});
