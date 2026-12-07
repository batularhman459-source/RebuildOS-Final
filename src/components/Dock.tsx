import { Link, useLocation } from 'react-router-dom';
import { Icon, type IconName } from './Icon';
import styles from './Dock.module.css';

interface Tab {
  to: string;
  label: string;
  icon: IconName;
  /** Other pages that belong to this tab (a goal under Plan, a day under Journal…). */
  also?: string[];
}

/** Four tabs. The Sky tab also holds the journal (and a day, and Settings); a goal sits under Plan. */
const TABS: Tab[] = [
  { to: '/', label: 'Today', icon: 'today' },
  { to: '/plan', label: 'Plan', icon: 'plan', also: ['/goal/'] },
  { to: '/sky', label: 'Sky', icon: 'sparkle', also: ['/journal', '/day/', '/settings'] },
  { to: '/progress', label: 'Details', icon: 'progress' },
];

function isOn(tab: Tab, pathname: string): boolean {
  if (tab.to === '/') return pathname === '/';
  return pathname.startsWith(tab.to) || (tab.also ?? []).some((p) => pathname.startsWith(p));
}

/** Floating dock. Hidden on full-screen moments. See DESIGN.md §6 Dock. */
export function Dock() {
  const { pathname } = useLocation();

  return (
    <nav className={styles.dock} aria-label="Main">
      <div className={styles.tabs}>
        {TABS.map((tab) => {
          const on = isOn(tab, pathname);
          return (
            <Link key={tab.to} to={tab.to} className={`${styles.tab} ${on ? styles.active : ''}`} data-tour={`tab-${tab.label.toLowerCase()}`} aria-current={on ? 'page' : undefined}>
              <Icon name={tab.icon} size={20} />
              <span>{tab.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
