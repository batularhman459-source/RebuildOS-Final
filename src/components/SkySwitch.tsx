import { Link, useLocation } from 'react-router-dom';
import styles from './SkySwitch.module.css';

/** The Sky tab holds two views: your stars and your journal (each star is a day you can write about). */
export function SkySwitch() {
  const { pathname } = useLocation();
  const onJournal = pathname.startsWith('/journal');
  return (
    <nav className={styles.switch} aria-label="Sky or journal">
      <Link to="/sky" className={`${styles.option} ${onJournal ? '' : styles.on}`} aria-current={onJournal ? undefined : 'page'}>
        Sky
      </Link>
      <Link to="/journal" className={`${styles.option} ${onJournal ? styles.on : ''}`} aria-current={onJournal ? 'page' : undefined}>
        Journal
      </Link>
    </nav>
  );
}
