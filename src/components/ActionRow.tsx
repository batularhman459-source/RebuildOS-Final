import { motion } from 'motion/react';
import { APPEAR, DURATION, EASE_OUT, SPRING_SNAP } from '../app/motion';
import { useRef, type PointerEvent, type ReactNode } from 'react';
import type { Action } from '../core/types';
import { completeAction, deleteAction, reopenAction, restoreAction } from '../data/actions';
import { useUndo } from '../app/undo';
import { useSheets } from '../app/sheets';
import { play } from '../app/sound';
import { Icon } from './Icon';
import styles from './ActionRow.module.css';

interface ActionRowProps {
  action: Action;
  meta?: string;
  /** Show the goal this task belongs to, under the title. */
  goal?: string;
  /** A drag grip at the end of the row (when the list can be reordered). */
  handle?: ReactNode;
  /** Render a div instead of a list item (the caller provides the item). */
  bare?: boolean;
}

/** How far (px) a swipe has to go before letting go does something. */
const SWIPE_AT = 88;

/**
 * A list row: check circle, title, optional meta. Tapping the title opens the task.
 * Swipe right to complete (or un-complete), swipe left to delete (with Undo), as in Mail
 * and Reminders. See DESIGN.md §6 List row.
 */
export function ActionRow({ action, meta, goal, handle, bare = false }: ActionRowProps) {
  const { openAction } = useSheets();
  const undo = useUndo();
  const done = action.state === 'done';
  // Only celebrate a tick the person just made, not rows that were already done.
  const doneAtMount = useRef(done).current;
  const front = useRef<HTMLDivElement>(null);
  const g = useRef({ x: 0, y: 0, dx: 0, id: -1, swiping: false, decided: false, swiped: false });

  function setOffset(dx: number, animate: boolean) {
    const el = front.current;
    if (!el) return;
    el.style.transition = animate ? 'transform 300ms cubic-bezier(0.22, 1, 0.36, 1)' : 'none';
    el.style.transform = dx ? `translate3d(${dx}px, 0, 0)` : '';
    const row = el.parentElement;
    if (row) row.dataset.swipe = dx > 0 ? 'right' : dx < 0 ? 'left' : '';
    if (row) row.dataset.armed = Math.abs(dx) >= SWIPE_AT ? 'yes' : '';
  }

  function down(e: PointerEvent<HTMLDivElement>) {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    g.current = { x: e.clientX, y: e.clientY, dx: 0, id: e.pointerId, swiping: false, decided: false, swiped: false };
  }

  function move(e: PointerEvent<HTMLDivElement>) {
    const s = g.current;
    if (e.pointerId !== s.id) return;
    const dx = e.clientX - s.x;
    const dy = e.clientY - s.y;
    if (!s.decided) {
      if (Math.abs(dx) < 10 && Math.abs(dy) < 10) return;
      s.decided = true;
      s.swiping = Math.abs(dx) > Math.abs(dy) * 1.2;
      if (s.swiping) e.currentTarget.setPointerCapture?.(e.pointerId);
    }
    if (!s.swiping) return;
    // A little resistance past the point where letting go acts.
    s.dx = Math.abs(dx) > SWIPE_AT ? Math.sign(dx) * (SWIPE_AT + (Math.abs(dx) - SWIPE_AT) * 0.35) : dx;
    setOffset(s.dx, false);
  }

  async function up(e: PointerEvent<HTMLDivElement>) {
    const s = g.current;
    if (e.pointerId !== s.id || !s.swiping) return;
    s.swiping = false;
    s.swiped = true;
    const dx = s.dx;
    if (dx >= SWIPE_AT) {
      setOffset(0, true);
      if (!done) play('tick');
      await (done ? reopenAction(action.id) : completeAction(action.id));
    } else if (dx <= -SWIPE_AT) {
      setOffset(-window.innerWidth, true);
      await new Promise((r) => window.setTimeout(r, 200));
      await deleteAction(action.id);
      undo.show('Task deleted', () => restoreAction(action.id));
    } else setOffset(0, true);
  }

  return (
    <Row bare={bare}>
      <span className={styles.revealRight} aria-hidden="true">
        {done ? 'Not done' : 'Done'}
      </span>
      <span className={styles.revealLeft} aria-hidden="true">
        Delete
      </span>
      <div
        ref={front}
        className={styles.front}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={(e) => void up(e)}
        onPointerCancel={() => setOffset(0, true)}
        onClickCapture={(e) => {
          // A swipe isn't a tap: don't open the task or tick it as well.
          if (g.current.swiped) {
            e.preventDefault();
            e.stopPropagation();
            g.current.swiped = false;
          }
        }}
      >
      <button
        type="button"
        className={styles.check}
        aria-label={done ? `Mark ${action.title} as not done` : `Mark ${action.title} as done`}
        aria-pressed={done}
        onClick={() => {
          if (!done) play('tick');
          void (done ? reopenAction(action.id) : completeAction(action.id));
        }}
      >
        <motion.span
          initial={false}
          className={`${styles.circle} ${done ? styles.circleDone : ''}`}
          animate={done ? { scale: [1, 1.22, 1] } : { scale: 1 }}
          transition={{ duration: 0.32, ease: EASE_OUT }}
        >
          {done && (
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <motion.path
                d="M5 12.5l4.5 4.5L19 7.5"
                initial={doneAtMount ? false : { pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.24, delay: 0.06, ease: EASE_OUT }}
              />
            </svg>
          )}
        </motion.span>
      </button>
      <button type="button" className={`${styles.title} ${done ? styles.titleDone : ''}`} onClick={() => openAction(action.id)}>
        <span className={styles.textCol}>
          <span className={styles.text}>{action.title}</span>
          {goal && (
            <span className={styles.sub}>
              <Icon name="goal" size={12} />
              {goal}
            </span>
          )}
        </span>
        {meta && (
          <span className={styles.meta}>
            {action.time && meta === action.time && <Icon name="clock" size={13} />}
            {meta}
          </span>
        )}
      </button>
      {handle}
      </div>
    </Row>
  );
}

function Row({ bare, children }: { bare: boolean; children: ReactNode }) {
  if (bare) return <div className={`${styles.row} ${styles.swipeRow}`}>{children}</div>;
  return (
    <motion.li
      layout="position"
      className={`${styles.row} ${styles.swipeRow}`}
      // New rows fade in; a removed row folds away so the rows below slide up (lists wrap rows in AnimatePresence).
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, height: 0, minHeight: 0, borderBottomWidth: 0, transition: { duration: DURATION.base, ease: EASE_OUT } }}
      transition={{ ...SPRING_SNAP, opacity: APPEAR }}
    >
      {children}
    </motion.li>
  );
}
