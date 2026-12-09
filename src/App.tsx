import { AnimatePresence, MotionConfig, motion, type Variants } from 'motion/react';
import { useEffect, useLayoutEffect, useRef, type ReactNode } from 'react';
import { Navigate, Route, Routes, useLocation, useNavigate, useNavigationType, useParams, type Location } from 'react-router-dom';
import { APPEAR, LEAVE, SPRING_MOVE } from './app/motion';
import { DayProvider } from './app/day';
import { SheetsProvider } from './app/sheets';
import { NavProvider, useNav, type NavDirection } from './app/nav';
import { UndoProvider } from './app/undo';
import { InstallFlow } from './app/InstallFlow';
import { Tour } from './app/Tour';
import { WhatsNew } from './app/WhatsNew';
import { Dock } from './components/Dock';
import { isRunning } from './core/focus';
import { getActiveSession } from './data/focus';
import { getLastSeenDay, setLastSeenDay } from './data/days';
import { shouldWelcomeBack } from './core/rebuild';
import { useDay } from './app/day';
import { Focus } from './screens/Focus';
import { Mission } from './screens/Mission';
import { Plan } from './screens/Plan';
import { Progress } from './screens/Progress';
import { Rebuild } from './screens/Rebuild';
import { CheckIn } from './screens/CheckIn';
import { DayCounted } from './screens/DayCounted';
import { WeekReview } from './screens/WeekReview';
import { Sky } from './screens/Sky';
import { Journal } from './screens/Journal';
import { DayView } from './screens/DayView';
import { Settings } from './screens/Settings';
import { Welcome } from './screens/Welcome';
import { Setup } from './screens/Setup';
import { needsSetup } from './data/setup';
import { markStartupReady } from './app/startup';
import { Today } from './screens/Today';
import styles from './App.module.css';

/** Full-screen moments hide the dock. */
const FULL_SCREEN = ['/focus', '/minimum', '/welcome', '/setup', '/checkin', '/done', '/week'];

export function App() {
  const { pathname } = useLocation();
  const fullScreen = FULL_SCREEN.some((p) => pathname.startsWith(p));
  useStatusBarColour(pathname);
  return (
    <MotionConfig reducedMotion="user">
      <NavProvider>
      <DayProvider>
        <UndoProvider>
        <SheetsProvider>
          <StartupRouting />
          <InstallFlow />
          <WhatsNew />
          <Tour />
          <div className={styles.shell}>
            <main className={styles.main}>
              <PageTransitions>{(location) => <AppRoutes location={location} />}</PageTransitions>
            </main>
            {!fullScreen && <Dock />}
          </div>
        </SheetsProvider>
        </UndoProvider>
      </DayProvider>
      </NavProvider>
    </MotionConfig>
  );
}

/**
 * On opening the app: go straight back to a running Focus session; otherwise, after
 * three or more days away, show Welcome back; a brand-new person gets the first-time setup. Then remember today as the last day seen.
 */
function StartupRouting() {
  const navigate = useNavigate();
  const day = useDay();
  const checked = useRef(false);

  useEffect(() => {
    if (checked.current) {
      void setLastSeenDay(day);
      return;
    }
    checked.current = true;
    void (async () => {
      const [session, lastSeen] = await Promise.all([getActiveSession(), getLastSeenDay()]);
      const path = window.location.pathname;
      if (session && isRunning(session.segments)) {
        if (path !== '/focus') navigate('/focus');
      } else if (shouldWelcomeBack(lastSeen, day) && path === '/') {
        navigate('/welcome');
      } else if (path === '/' && (await needsSetup())) {
        navigate('/setup', { replace: true });
      }
      markStartupReady();
      await setLastSeenDay(day);
    })();
  }, [navigate, day]);

  return null;
}

/**
 * The phone's status bar area (behind the time and battery) matches the app, which is
 * dark everywhere.
 */
function useStatusBarColour(pathname: string) {
  useEffect(() => {
    let meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    if (!meta) {
      meta = document.createElement('meta');
      meta.name = 'theme-color';
      document.head.appendChild(meta);
    }
    meta.content = '#121110';
  }, [pathname]);
}

/** Goals used to live at /mission/:id. */
function OldMissionLink() {
  const { id = '' } = useParams();
  return <Navigate to={`/goal/${id}`} replace />;
}

function AppRoutes({ location }: { location: Location }) {
  return (
    <Routes location={location}>
      <Route path="/" element={<Today />} />
      <Route path="/plan" element={<Plan />} />
      <Route path="/progress" element={<Progress />} />
      <Route path="/goal/:id" element={<Mission />} />
      <Route path="/mission/:id" element={<OldMissionLink />} />
      <Route path="/focus" element={<Focus />} />
      <Route path="/minimum" element={<Rebuild />} />
      <Route path="/rebuild" element={<Navigate to="/minimum" replace />} />
      <Route path="/welcome" element={<Welcome />} />
      <Route path="/setup" element={<Setup />} />
      <Route path="/close" element={<Navigate to="/" replace />} />
      <Route path="/checkin" element={<CheckIn />} />
      <Route path="/done" element={<DayCounted />} />
      <Route path="/week" element={<WeekReview />} />
      <Route path="/sky" element={<Sky />} />
      <Route path="/journal" element={<Journal />} />
      <Route path="/day/:day" element={<DayView />} />
      <Route path="/settings" element={<Settings />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

interface PageCustom {
  dir: NavDirection;
  /** How far the leaving page was scrolled, so it stays where it was while it slides. */
  scroll: number;
}

/** iOS: the page above slides over the page below, which moves a little and dims. */
const UNDER = '-28%';
const page: Variants = {
  // Layers are set from the first frame: the page that moves on top is above the other.
  enter: ({ dir }: PageCustom) =>
    dir === 'forward'
      ? { x: '100%', zIndex: 2 }
      : dir === 'back'
        ? { x: UNDER, opacity: 0.7, zIndex: 0 }
        : dir === 'swiped'
          ? { x: '-8%', opacity: 0.85, zIndex: 0 }
          : dir === 'fade'
            ? { opacity: 0, zIndex: 2 }
            : { zIndex: 1 },
  shown: ({ dir }: PageCustom) => ({
    x: 0,
    opacity: 1,
    transition: dir === 'fade' ? APPEAR : SPRING_MOVE,
    transitionEnd: { zIndex: 1 },
  }),
  leave: ({ dir }: PageCustom) => {
    if (dir === 'forward') return { x: UNDER, opacity: 0.7, zIndex: 1, transition: SPRING_MOVE };
    if (dir === 'back') return { x: '100%', zIndex: 2, transition: SPRING_MOVE };
    if (dir === 'fade') return { opacity: 0, zIndex: 1, transition: LEAVE };
    // Tabs, swipes and the browser's own back: the old page goes at once.
    return { opacity: 0, transition: { duration: 0 } };
  },
};

/**
 * The real pages move when you navigate (not a picture of them): the leaving page stays
 * on screen while the new one slides over or under it. Direction comes from nav.tsx.
 */
function PageTransitions({ children }: { children: (location: Location) => ReactNode }) {
  const location = useLocation();
  const pop = useNavigationType() === 'POP';
  const { directionFor } = useNav();
  const scrollY = useRef(0);
  /** The page on screen and how it arrived; decided once per page (refs survive StrictMode's double render). */
  const shown = useRef({ key: location.pathname, custom: { dir: 'none', scroll: 0 } as PageCustom });

  useEffect(() => {
    const onScroll = () => {
      scrollY.current = window.scrollY;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // A new page: decide how it arrives (during render, before the scroll is reset).
  if (location.pathname !== shown.current.key) {
    shown.current = { key: location.pathname, custom: { dir: directionFor(shown.current.key, location.pathname, pop), scroll: scrollY.current } };
  }
  const current = shown.current;

  // A new page starts at the top; the leaving page keeps showing what you were looking at.
  // Both happen before the first frame is painted.
  useLayoutEffect(() => {
    for (const el of document.querySelectorAll<HTMLElement>('main [data-page]')) {
      // On the contents, not the page: motion keeps the popped-out page itself in place.
      if (el.dataset.page === current.key) {
        // Coming straight back to a page that was still leaving: make it whole again.
        el.inert = false;
        const inner = el.firstElementChild as HTMLElement | null;
        if (inner) inner.style.top = '';
        continue;
      }
      const inner = el.firstElementChild as HTMLElement | null;
      if (inner) inner.style.top = `${-current.custom.scroll}px`;
      // A page on its way out can't be tapped or read any more.
      el.inert = true;
    }
    window.scrollTo(0, 0);
    scrollY.current = 0;
  }, [current]);

  return (
    <AnimatePresence initial={false} mode="popLayout" custom={current.custom}>
      <motion.div key={current.key} data-page={current.key} className={styles.page} custom={current.custom} variants={page} initial="enter" animate="shown" exit="leave">
        <div className={styles.pageInner}>{children(location)}</div>
      </motion.div>
    </AnimatePresence>
  );
}
