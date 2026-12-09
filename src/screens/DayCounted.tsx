import { useLiveQuery } from 'dexie-react-hooks';
import { motion, type Variants } from 'motion/react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useEffect, useRef } from 'react';
import { milestoneFor } from '../core/milestones';
import { markInstallPromptDue } from '../data/install';
import { isInstalled } from '../data/storage';
import { play } from '../app/sound';
import { undoDone, type DoneInfo } from '../data/checkin';
import { useDay } from '../app/day';
import { Stage } from '../components/Stage';
import { Star } from '../components/Star';
import { dayKey } from '../core/day';
import { APP_LOCALE } from '../core/locale';
import { activeDays, lastSevenDays } from '../core/progress';
import type { Feeling } from '../core/types';
import { closeDay } from '../data/closeDay';
import { db } from '../data/db';
import { DURATION, EASE_OUT, SPRING_POP } from '../app/motion';
import styles from './DayCounted.module.css';

const narrow = new Intl.DateTimeFormat(APP_LOCALE, { weekday: 'narrow' });
const weekdayLong = new Intl.DateTimeFormat(APP_LOCALE, { weekday: 'long' });
const dayOf = (t: number) => dayKey(new Date(t));


const LINES: Record<Feeling, string> = {
  good: 'You did your main thing. That’s how it adds up.',
  okay: 'Small and real. That still moves you forward.',
  rough: 'A rough day, and you still showed up.',
};

const rise: Variants = {
  hidden: { opacity: 0, y: 10 },
  show: (delay: number) => ({ opacity: 1, y: 0, transition: { duration: DURATION.slow, ease: EASE_OUT, delay } }),
};

/**
 * One short sequence (about 0.8 s): the star pops in with a single ring, the words rise,
 * then today's star fills in the week. Nothing loops.
 */
const AT = { star: 0.05, title: 0.18, line: 0.26, week: 0.34, buttons: 0.42, fill: 0.6, count: 0.7 };

/** The moment the day counts: once a day, after the main thing, its smaller version, or the minimum. */
export function DayCounted() {
  const day = useDay();
  const navigate = useNavigate();
  const done = (useLocation().state as { done?: DoneInfo } | null)?.done;
  const starRef = useRef<HTMLDivElement>(null);
  const data = useLiveQuery(async () => {
    const [actions, sessions, checks, days] = await Promise.all([
      db.actions.toArray(),
      db.focusSessions.toArray(),
      db.habitChecks.toArray(),
      db.days.toArray(),
    ]);
    const record = days.find((d) => d.day === day);
    const wins = days.filter((d) => d.smallWin).map((d) => d.day);
    // Today counts here even before anything is saved for it (e.g. straight from a tick).
    const week = lastSevenDays(day, actions, sessions, dayOf, checks, [...wins, day]);
    const total = activeDays(actions, sessions, dayOf, checks, [...wins, day]).size;
    return { week, total, feeling: record?.feeling ?? 'good' };
  }, [day]);

  // A good moment to suggest the home screen (it also keeps the sky safe); shown back on Today.
  useEffect(() => {
    if (!isInstalled()) void markInstallPromptDue();
    // The chime lands with the star.
    const t = window.setTimeout(() => play('counted'), 250);
    return () => window.clearTimeout(t);
  }, []);

  async function close() {
    await closeDay(day, { leftovers: {}, tomorrowMain: undefined });
    navigate('/sky', { replace: true });
  }

  return (
    <div className={styles.root}>
      <Stage glowTop="38%" aria-label="Day counted">
        <div className={styles.spacer} />
        <div className={styles.starWrap}>
          <motion.span
            className={styles.ring}
            aria-hidden="true"
            initial={{ opacity: 0.8, scale: 0.5 }}
            animate={{ opacity: 0, scale: 2 }}
            transition={{ duration: 0.9, ease: EASE_OUT, delay: AT.star + 0.12 }}
          />
          <motion.div ref={starRef} initial={{ opacity: 0, scale: 0.4, rotate: -24 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} transition={{ ...SPRING_POP, delay: AT.star }}>
            <Star size={104} variant="gradient" />
          </motion.div>
        </div>
        <motion.h1 className={styles.title} initial="hidden" animate="show" custom={AT.title} variants={rise}>
          {data ? (milestoneFor(data.total)?.title ?? `Day ${data.total} counted.`) : 'Day counted.'}
        </motion.h1>
        {data && (
          <>
            <motion.p className={styles.line} initial="hidden" animate="show" custom={AT.line} variants={rise}>
              {milestoneFor(data.total)?.line ?? LINES[data.feeling]}
            </motion.p>
            <motion.ol className={styles.week} aria-label="Last 7 days" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: DURATION.base, delay: AT.week }}>
              {data.week.days.map(({ day: d, active }) => {
                const isToday = d === day;
                const date = new Date(`${d}T12:00:00`);
                return (
                  <li key={d} className={styles.day} aria-label={`${isToday ? 'Today' : weekdayLong.format(date)}: ${active ? 'active' : 'not active'}`}>
                    <span className={styles.starSlot}>
                      <Star size={22} variant="empty" />
                      {active && (
                        <motion.span
                          className={styles.starFill}
                          initial={isToday ? { opacity: 0, scale: 0.2 } : false}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ ...SPRING_POP, delay: AT.fill }}
                        >
                          <Star size={22} variant="solid" />
                        </motion.span>
                      )}
                    </span>
                    <span className={`${styles.dayLabel} ${isToday ? styles.today : ''}`} aria-hidden="true">
                      {isToday ? 'Today' : narrow.format(date)}
                    </span>
                  </li>
                );
              })}
            </motion.ol>
            <motion.p className={styles.count} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: DURATION.base, delay: AT.count }}>
              Active on {data.week.activeCount} of the last 7 days
            </motion.p>
          </>
        )}
        <div className={styles.spacerLarge} />
        <motion.div className={styles.buttons} initial="hidden" animate="show" custom={AT.buttons} variants={rise}>
          <button
            type="button"
            className={styles.primary}
            onClick={() => {
              // The star flies from here into the sky (see Sky.tsx).
              const r = starRef.current?.getBoundingClientRect();
              navigate('/sky', { replace: true, state: r ? { arrived: { x: r.left + r.width / 2, y: r.top + r.height / 2, size: r.width } } : undefined });
            }}
          >
            Add it to your sky
          </button>
          <button type="button" className={styles.secondary} onClick={() => void close()}>
            Close for today
          </button>
          {done && (
            <button
              type="button"
              className={styles.undo}
              onClick={async () => {
                await undoDone(day, done);
                navigate('/', { replace: true });
              }}
            >
              Tapped Done by mistake? Undo
            </button>
          )}
        </motion.div>
      </Stage>
    </div>
  );
}
