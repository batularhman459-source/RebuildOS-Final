import { motion, type Variants } from 'motion/react';
import { EASE_OUT } from '../app/motion';
import { Star } from './Star';
import styles from './Intro.module.css';

/**
 * The first screen: what RebuildOS is, in three rows, then setup. Built from the same
 * pieces as the check-in (big title, rows with a round icon), so it looks like the app.
 */

const ROWS = [
  {
    title: 'Say how today feels',
    text: 'Good, okay or rough. Your day adapts to the answer.',
    icon: 'M12 8a4 4 0 1 0 0 8a4 4 0 1 0 0-8z M12 2.5v2 M12 19.5v2 M5.3 5.3l1.4 1.4 M17.3 17.3l1.4 1.4 M2.5 12h2 M19.5 12h2 M5.3 18.7l1.4-1.4 M17.3 6.7l1.4-1.4',
  },
  {
    title: 'Work on what matters',
    text: 'One main thing for your goal, plus your own tasks and habits.',
    icon: 'M5 12.5l4.5 4.5L19 7.5',
  },
  {
    title: 'Watch your sky grow',
    text: 'Every day that counts adds a star. Rough days count too.',
    icon: 'M12 2C12.6 8.2 15.8 11.4 22 12C15.8 12.6 12.6 15.8 12 22C11.4 15.8 8.2 12.6 2 12C8.2 11.4 11.4 8.2 12 2Z',
  },
] as const;

const ease = EASE_OUT;
const list: Variants = { show: { transition: { staggerChildren: 0.05, delayChildren: 0.15 } } };
const item: Variants = { hidden: { opacity: 0, y: 12 }, show: { opacity: 1, y: 0, transition: { duration: 0.45, ease } } };

export function Intro({ onDone, onSkip }: { onDone: () => void; onSkip: () => void }) {
  return (
    <motion.div className={styles.intro} initial="hidden" animate="show" exit={{ opacity: 0, transition: { duration: 0.15 } }} variants={list}>
      <div className={styles.fill} />
      <motion.div className={styles.head} variants={item}>
        <Star size={30} variant="gradient" />
        <h1 className={styles.title}>Welcome to RebuildOS</h1>
        <p className={styles.text}>A plan for the days you feel great, and the days you don’t.</p>
      </motion.div>
      <ul className={styles.rows}>
        {ROWS.map((r) => (
          <motion.li key={r.title} className={styles.row} variants={item}>
            <span className={styles.icon}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d={r.icon} />
              </svg>
            </span>
            <span className={styles.rowText}>
              <span className={styles.rowTitle}>{r.title}</span>
              <span className={styles.rowSub}>{r.text}</span>
            </span>
          </motion.li>
        ))}
      </ul>
      <div className={styles.fill} />
      <motion.div className={styles.buttons} variants={item}>
        <button type="button" className={styles.primary} onClick={onDone}>
          Get started
        </button>
        <button type="button" className={styles.skip} onClick={onSkip}>
          Skip setup
        </button>
      </motion.div>
    </motion.div>
  );
}
