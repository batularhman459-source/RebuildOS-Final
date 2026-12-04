import { useId, useState } from 'react';
import { setSoundsOn, soundsOn } from '../app/sound';
import styles from './Preferences.module.css';

/** Per-phone preferences. More (day start, week start, text size) can slot in here later. */
export function Preferences() {
  const [sounds, setSounds] = useState(soundsOn);
  const id = useId();
  return (
    <section aria-labelledby={`${id}-h`} className={styles.section}>
      <h2 id={`${id}-h`} className={styles.heading}>
        Preferences
      </h2>
      <div className={styles.card}>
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
      </div>
    </section>
  );
}
