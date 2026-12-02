import { NavLink, useLocation } from 'react-router-dom';
import { Icon, type IconName } from './Icon';
import styles from './Dock.module.css';

interface Tab {
  to: string;
  label: string;
  icon: IconName;
  /** Other pages that belong to this tab (a goal under Plan, a day under Journal…). */
  also?: string[];
}

/** Five tabs with the sky in the middle. Settings and goal/day pages sit under their tab. */
const TABS: Tab[] = [
  { to: '/', label: 'Today', icon: 'today' },
  { to: '/plan', label: 'Plan', icon: 'plan', also: ['/goal/'] },
  { to: '/sky', label: 'Sky', icon: 'sparkle', also: ['/settings'] },
  { to: '/journal', label: 'Journal', icon: 'pen', also: ['/day/'] },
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
            <NavLink key={tab.to} to={tab.to} end={tab.to === '/'} className={() => `${styles.tab} ${on ? styles.active : ''}`} aria-current={on ? 'page' : undefined}>
              <Icon name={tab.icon} size={20} />
              <span>{tab.label}</span>
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
}
