import { useLiveQuery } from 'dexie-react-hooks';
import { EASE_OUT } from './motion';
import { AnimatePresence, motion } from 'motion/react';
import { useCallback, useEffect, useLayoutEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useLocation } from 'react-router-dom';
import { useDay } from './day';
import { db } from '../data/db';
import { markTourDone, tourState } from '../data/tour';
import styles from './Tour.module.css';

/**
 * The first-day tour: after setup and the first check-in, a spotlight walks through the
 * real Today screen and the tabs, one short sentence each. Parts that aren't on screen
 * (no habits yet, say) are skipped. Show it again from Settings.
 */

interface Step {
  target: string;
  title: string;
  text: string;
}

const STEPS: Step[] = [
  { target: 'main', title: 'Your main thing', text: 'One step towards your goal. Tap Done when it’s finished, or Something else to get a different one.' },
  { target: 'ask', title: 'Your main thing', text: 'Write the one thing you want to get done today, or pick one of your goal’s tasks.' },
  { target: 'feeling', title: 'How today feels', text: 'Feeling better or worse than this morning? Tap here to change it, and your day adapts.' },
  { target: 'habits', title: 'Your habits', text: 'Tap a habit to tick it off for today.' },
  { target: 'add', title: 'Your own tasks', text: 'Anything else for today goes here. Swipe a task right to finish it, left to delete it.' },
  { target: 'tab-plan', title: 'Plan', text: 'All your goals with their tasks, your habits, and the tiny things for rough days.' },
  { target: 'tab-sky', title: 'Sky', text: 'Every day that counts becomes a star. Your journal and Settings are here too.' },
  { target: 'tab-details', title: 'Details', text: 'How you’re doing over time, and the weekly check-in.' },
];

const PAD = 8;

interface Box {
  top: number;
  left: number;
  width: number;
  height: number;
  radius: number;
}

function find(target: string): HTMLElement | null {
  const el = document.querySelector<HTMLElement>(`[data-tour="${target}"]`);
  if (!el) return null;
  const r = el.getBoundingClientRect();
  return r.width > 0 && r.height > 0 ? el : null;
}

function boxOf(el: HTMLElement): Box {
  const r = el.getBoundingClientRect();
  const radius = Math.min(28, parseFloat(getComputedStyle(el).borderRadius) || 16) + PAD / 2;
  return { top: r.top - PAD, left: r.left - PAD, width: r.width + PAD * 2, height: r.height + PAD * 2, radius };
}

export function Tour() {
  const { pathname } = useLocation();
  const day = useDay();
  const ready = useLiveQuery(async () => {
    const [state, record] = await Promise.all([tourState(), db.days.get(day)]);
    return state === 'due' && !!record?.feeling && !record.closedAt;
  }, [day]);
  const active = pathname === '/' && !!ready;

  // Let Today settle before the first spotlight.
  const [started, setStarted] = useState(false);
  useEffect(() => {
    if (!active) {
      setStarted(false);
      return;
    }
    const t = window.setTimeout(() => setStarted(true), 900);
    return () => window.clearTimeout(t);
  }, [active]);

  const steps = started ? STEPS.filter((s) => find(s.target)) : [];
  const [index, setIndex] = useState(0);
  const step = steps[Math.min(index, steps.length - 1)];
  const [box, setBox] = useState<Box | null>(null);

  const measure = useCallback(() => {
    const el = step ? find(step.target) : null;
    setBox(el ? boxOf(el) : null);
  }, [step]);

  useLayoutEffect(() => {
    if (!step) return;
    const el = find(step.target);
    if (!el) return;
    if (!el.closest('nav')) el.scrollIntoView({ block: 'center', behavior: 'instant' as ScrollBehavior });
    measure();
    window.addEventListener('resize', measure);
    window.addEventListener('scroll', measure, true);
    return () => {
      window.removeEventListener('resize', measure);
      window.removeEventListener('scroll', measure, true);
    };
  }, [step, measure]);

  function finish() {
    setIndex(0);
    setBox(null);
    void markTourDone();
  }

  const open = active && started && !!step && !!box;
  const last = index >= steps.length - 1;
  const below = box ? box.top + box.height / 2 < window.innerHeight * 0.5 : true;

  return createPortal(
    <AnimatePresence>
      {open && box && (
        <motion.div
          className={styles.root}
          role="dialog"
          aria-modal="true"
          aria-label="A quick look around"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
        >
          <motion.div
            className={styles.spot}
            initial={false}
            animate={{ top: box.top, left: box.left, width: box.width, height: box.height, borderRadius: box.radius }}
            transition={{ type: 'spring', stiffness: 380, damping: 36 }}
          />
          <motion.div
            key={step.target}
            className={styles.card}
            style={below ? { top: box.top + box.height + 12 } : { bottom: window.innerHeight - box.top + 12 }}
            initial={{ opacity: 0, y: below ? -6 : 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, ease: EASE_OUT }}
          >
            <p className={styles.count}>
              {index + 1} of {steps.length}
            </p>
            <h2 className={styles.title}>{step.title}</h2>
            <p className={styles.text}>{step.text}</p>
            <div className={styles.buttons}>
              {!last && (
                <button type="button" className={styles.skip} onClick={finish}>
                  Skip
                </button>
              )}
              <button type="button" className={styles.next} autoFocus onClick={() => (last ? finish() : setIndex(index + 1))}>
                {last ? 'Got it' : 'Next'}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
