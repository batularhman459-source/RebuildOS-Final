import { useLiveQuery } from 'dexie-react-hooks';
import { useEffect, useId, useState } from 'react';
import { WhatsNewSheet } from '../app/WhatsNew';
import { RELEASES } from '../core/firstWeek';
import { getName, setName } from '../data/profile';
import { setSoundsOn, soundsOn } from '../app/sound';
import { useNavigate } from 'react-router-dom';
import { markTourDue } from '../data/tour';
import styles from './Preferences.module.css';

/** Per-phone preferences. More (day start, week start, text size) can slot in here later. */
export function Preferences() {
  const [sounds, setSounds] = useState(soundsOn);
  const saved = useLiveQuery(() => getName(), []);
  const [name, setNameValue] = useState('');
  const [whatsNew, setWhatsNew] = useState(false);
  const navigate = useNavigate();
  useEffect(() => {
    if (saved !== undefined) setNameValue(saved);
  }, [saved]);
  const id = useId();
  return (
    <section aria-labelledby={`${id}-h`} className={styles.section}>
      <h2 id={`${id}-h`} className={styles.heading}>
        Preferences
      </h2>
      <div className={styles.card}>
        <label className={styles.row} htmlFor={`${id}-name`}>
          <span className={styles.text}>
            <span>Your name</span>
            <span className={styles.sub}>The check-in greets you with it</span>
          </span>
          <input
            id={`${id}-name`}
            className={styles.nameInput}
            value={name}
            onChange={(e) => setNameValue(e.target.value)}
            onBlur={() => void setName(name)}
            onKeyDown={(e) => e.key === 'Enter' && (e.currentTarget as HTMLInputElement).blur()}
            placeholder="Add"
            autoComplete="given-name"
            maxLength={40}
            enterKeyHint="done"
          />
        </label>
        <label className={styles.row} htmlFor={`${id}-sounds`}>
          <span className={styles.text}>
            <span>Sounds</span>
            <span className={styles.sub}>A soft tick on Done and a chime when the day counts</span>
          </span>
          <input
            id={`${id}-sounds`}
            type="checkbox"
            role="switch"
            className={styles.switch}
            checked={sounds}
            onChange={(e) => {
              setSounds(e.target.checked);
              setSoundsOn(e.target.checked);
            }}
          />
        </label>
        <button
          type="button"
          className={styles.row}
          onClick={async () => {
            await markTourDue();
            navigate('/');
          }}
        >
          <span className={styles.text}>
            <span>Show me around</span>
            <span className={styles.sub}>A quick tour of Today and the tabs</span>
          </span>
          <span className={styles.chevron} aria-hidden="true">
            ›
          </span>
        </button>
        <button type="button" className={styles.row} onClick={() => setWhatsNew(true)}>
          <span className={styles.text}>What’s new</span>
          <span className={styles.chevron} aria-hidden="true">
            ›
          </span>
        </button>
      </div>
      <WhatsNewSheet open={whatsNew} onClose={() => setWhatsNew(false)} releases={RELEASES} />
    </section>
  );
}
