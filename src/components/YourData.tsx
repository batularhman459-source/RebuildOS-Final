import { useRef, useState, type ChangeEvent } from 'react';
import { parseBackup, type Backup } from '../core/backup';
import { formatShortDay } from '../core/locale';
import { eraseEverything, restoreBackup, saveBackup } from '../data/backup';
import { isInstalled } from '../data/install';
import { useLiveQuery } from 'dexie-react-hooks';
import { lastBackupAt } from '../data/safety';
import { InstallSteps } from './InstallSteps';
import { Sheet } from './Sheet';
import forms from './forms.module.css';
import styles from './YourData.module.css';

function isoDay(t: number): string {
  const d = new Date(t);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/** Install, back up and restore. Everything lives on this device until accounts exist. */
export function YourData() {
  const [installOpen, setInstallOpen] = useState(false);
  const [erasing, setErasing] = useState(false);

  async function startOver() {
    await eraseEverything();
    // A clean reload: the app opens on the intro, like the first time.
    window.location.assign('/');
  }
  const [message, setMessage] = useState<string | null>(null);
  const [pending, setPending] = useState<Backup | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const installed = isInstalled();
  const lastBackup = useLiveQuery(async () => (await lastBackupAt()) ?? null, []);

  async function exportData() {
    const result = await saveBackup();
    setMessage(result === 'cancelled' ? null : 'Backup saved. Keep it somewhere safe, like Files or iCloud Drive.');
  }

  async function chooseFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const parsed = parseBackup(await file.text());
    if (!parsed.ok) {
      setMessage(parsed.reason);
      return;
    }
    setMessage(null);
    setPending(parsed.backup);
  }

  async function confirmRestore() {
    if (!pending) return;
    await restoreBackup(pending);
    setPending(null);
    setMessage('Backup restored.');
  }

  return (
    <section aria-labelledby="data-heading" className={styles.section}>
      <h2 id="data-heading" className={styles.heading}>
        Your data
      </h2>
      <div className={`${styles.status} ${installed ? '' : styles.statusWarn}`}>
        <p className={styles.statusTitle}>{installed ? 'On your home screen' : 'Not on your home screen yet'}</p>
        <p className={styles.statusText}>
          {installed
            ? 'Your sky is stored on this phone. A backup keeps it if you change or lose your phone.'
            : 'Safari can clear data from websites you haven’t opened for a while. Add RebuildOS to your home screen so your sky stays.'}
        </p>
        <p className={styles.statusText}>
          Last backup: {lastBackup === undefined ? '…' : lastBackup === null ? 'never' : formatShortDay(isoDay(lastBackup))}
        </p>
      </div>
      <div className={styles.list}>
        {!installed && (
          <button type="button" className={styles.row} onClick={() => setInstallOpen(true)}>
            Add to home screen
          </button>
        )}
        <button type="button" className={styles.row} onClick={() => void exportData()}>
          Save a backup
        </button>
        <button type="button" className={styles.row} onClick={() => fileRef.current?.click()}>
          Restore from a backup
        </button>
        <button type="button" className={`${styles.row} ${styles.danger}`} onClick={() => setErasing(true)}>
          Start over
        </button>
      </div>
      <input ref={fileRef} type="file" accept="application/json,.json" className="visually-hidden" tabIndex={-1} aria-hidden="true" onChange={(e) => void chooseFile(e)} />
      {message && (
        <p className={styles.message} role="status">
          {message}
        </p>
      )}


      <Sheet open={installOpen} onClose={() => setInstallOpen(false)} label="Add to home screen">
        <h2 className={forms.title}>Add to home screen</h2>
        <InstallSteps />
      </Sheet>

      <Sheet open={erasing} onClose={() => setErasing(false)} label="Start over">
        <h2 className={forms.title}>Start over?</h2>
        <p className={styles.sheetText}>
          This deletes everything on this phone: goals, tasks, habits, your journal and your sky. The app starts again from the beginning. It can’t be
          undone, so save a backup first if you might want it back.
        </p>
        <button type="button" className={`${forms.primary} ${styles.dangerButton}`} onClick={() => void startOver()}>
          Delete everything and start over
        </button>
        <button type="button" className={styles.cancel} onClick={() => setErasing(false)}>
          Cancel
        </button>
      </Sheet>

      <Sheet open={pending !== null} onClose={() => setPending(null)} label="Restore backup">
        {pending && (
          <>
            <h2 className={forms.title}>Restore this backup?</h2>
            <p className={styles.sheetText}>
              It’s from {formatShortDay(isoDay(pending.exportedAt))} and has {pending.tables.actions.filter((a) => !a.deletedAt).length} tasks and{' '}
              {pending.tables.missions.filter((m) => !m.deletedAt).length} goals. It will replace everything currently on this phone.
            </p>
            <button type="button" className={forms.primary} onClick={() => void confirmRestore()}>
              Replace with backup
            </button>
            <button type="button" className={styles.cancel} onClick={() => setPending(null)}>
              Cancel
            </button>
          </>
        )}
      </Sheet>
    </section>
  );
}
