import { useLiveQuery } from 'dexie-react-hooks';
import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Sheet } from '../components/Sheet';
import { Star } from '../components/Star';
import forms from '../components/forms.module.css';
import { RELEASES, unseenReleases, type Release } from '../core/firstWeek';
import { getInstallPromptState, isInstalled } from '../data/install';
import { markReleaseSeen, seenRelease } from '../data/profile';
import { needsSetup } from '../data/setup';
import styles from './WhatsNew.module.css';

/** The list itself, used after an update and from Settings. */
export function WhatsNewSheet({ open, onClose, releases }: { open: boolean; onClose: () => void; releases: Release[] }) {
  return (
    <Sheet open={open} onClose={onClose} label="What’s new">
      <h2 className={forms.title}>What’s new</h2>
      <div className={styles.releases}>
        {releases.map((r) => (
          <section key={r.id} className={styles.release} aria-label={r.title}>
            <h3 className={styles.releaseTitle}>
              <Star size={14} />
              {r.title}
            </h3>
            <ul className={styles.items}>
              {r.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      <button type="button" className={forms.primary} onClick={onClose}>
        Got it
      </button>
    </Sheet>
  );
}

/**
 * After an update, once, back on Today: what changed since last time. Never at the same
 * time as the home-screen suggestion; new people skip it (their intro covers it).
 */
export function WhatsNew() {
  const { pathname } = useLocation();
  const [closed, setClosed] = useState(false);
  const unseen = useLiveQuery(async () => {
    const [seen, isNew, install] = await Promise.all([seenRelease(), needsSetup(), getInstallPromptState()]);
    if (isNew) return [];
    if (!isInstalled() && install.due && !install.shownBefore) return [];
    // People from before "What's new" existed see the latest one.
    return seen === undefined ? RELEASES.slice(0, 1) : unseenReleases(seen);
  }, []);

  const open = pathname === '/' && !closed && !!unseen && unseen.length > 0;
  return (
    <WhatsNewSheet
      open={open}
      releases={unseen ?? []}
      onClose={() => {
        setClosed(true);
        void markReleaseSeen();
      }}
    />
  );
}
