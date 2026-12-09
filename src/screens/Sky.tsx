import { useLiveQuery } from 'dexie-react-hooks';
import { EASE_OUT, DURATION } from '../app/motion';
import { motion } from 'motion/react';
import { useEffect, useMemo, useRef, useState, type PointerEvent } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useNav } from '../app/nav';
import { useDay } from '../app/day';
import { dayKey } from '../core/day';
import { activeDays } from '../core/progress';
import { buildSky, monthCentres, nearestNode, neighbours, SKY_REST, STAR_SIZE, stepSky, type Sky as SkyModel, type StarKind } from '../core/sky';
import { APP_LOCALE } from '../core/locale';
import { shareSky } from '../data/shareSky';
import { SkySwitch } from '../components/SkySwitch';
import { Star } from '../components/Star';
import type { DayKey, Feeling } from '../core/types';
import { db } from '../data/db';
import styles from './Sky.module.css';

const dayOf = (t: number) => dayKey(new Date(t));
const monthName = new Intl.DateTimeFormat(APP_LOCALE, { month: 'short' });
/** Layout steps per second: calm, and the same on 60 Hz and 120 Hz screens. */
const STEP_MS = 1000 / 30;
const ease = EASE_OUT;

const FILL: Record<StarKind, string> = {
  good: '#F49A70',
  okay: '#E8906A',
  rough: '#C98563',
  none: 'rgba(255,255,255,0.28)',
};
const STAR_PATH = 'M12 2C12.6 8.2 15.8 11.4 22 12C15.8 12.6 12.6 15.8 12 22C11.4 15.8 8.2 12.6 2 12C8.2 11.4 11.4 8.2 12 2Z';

/**
 * Your sky: every day that counted is a star, and none are ever taken away. The stars
 * burst out, settle like a graph of linked notes, and can be dragged; then everything is
 * still (frames stop), so the phone isn't redrawing all the time.
 */
export function Sky() {
  const today = useDay();
  const arrived = (useLocation().state as { arrived?: { x: number; y: number; size: number } } | null)?.arrived;
  const [landed, setLanded] = useState(!arrived);
  const current = useRef<{ sky: SkyModel; width: number; height: number; box: HTMLDivElement | null } | null>(null);
  const data = useLiveQuery(async () => {
    const [actions, sessions, checks, days] = await Promise.all([
      db.actions.toArray(),
      db.focusSessions.toArray(),
      db.habitChecks.toArray(),
      db.days.toArray(),
    ]);
    const wins = days.filter((d) => d.smallWin).map((d) => d.day);
    const active = activeDays(actions, sessions, dayOf, checks, wins);
    const feelings = new Map<DayKey, Feeling>(days.filter((d) => d.feeling).map((d) => [d.day, d.feeling!]));
    const since = [...active, ...days.map((d) => d.day)].sort()[0] ?? today;
    return { active, feelings, since };
  }, [today]);

  return (
    <div className={styles.root}>
      <div className={styles.glow} aria-hidden="true" />
      <div className={styles.grain} aria-hidden="true" />
      <div className={styles.content}>
        {data && (
          <>
            <motion.header className={styles.header} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: DURATION.slow, ease }}>
              <button
                type="button"
                className={`${styles.gear} ${styles.share}`}
                aria-label="Share your sky"
                onClick={() => {
                  const s = current.current;
                  if (s) void shareSky(s.sky, data.active.size, s.width, s.height);
                }}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M12 3v12M8 7l4-4 4 4M6 11H5a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-8a1 1 0 0 0-1-1h-1" />
                </svg>
              </button>
              <Link to="/settings" className={styles.gear} aria-label="Settings">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z" />
                  <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" />
                </svg>
              </Link>
              <SkySwitch />
              <p className={styles.count}>
                <span className={`${styles.number} ${arrived && landed ? styles.bump : ''}`}>{landed ? data.active.size : Math.max(0, data.active.size - 1)}</span>
                <span>{(landed ? data.active.size : data.active.size - 1) === 1 ? 'day counted' : 'days counted'}</span>
              </p>
              <p className={styles.lead}>
                {data.active.size === 0
                  ? 'Your first star appears the first time a day counts.'
                  : data.active.size === 1
                    ? 'Your sky starts here. Every day that counts adds a star.'
                    : 'Every day that counts adds a star. None are ever taken away.'}
              </p>
            </motion.header>

            <SkyGraph today={today} active={data.active} feelings={data.feelings} since={data.since} todayShown={landed} flew={!!arrived} onReady={(v) => (current.current = v)} />
            {arrived && !landed && <FlyingStar from={arrived} target={current} onLand={() => setLanded(true)} />}

            <p className={styles.legend}>
              <span>Tap a star to open that day · drag to move it</span>
            </p>


          </>
        )}
      </div>
    </div>
  );
}

interface GraphProps {
  onReady: (v: { sky: SkyModel; width: number; height: number; box: HTMLDivElement | null }) => void;
  /** False while today's star is still flying in from Day counted. */
  todayShown: boolean;
  /** Today's star came flying in: it lands with a small impact instead of popping up. */
  flew: boolean;
  today: DayKey;
  active: ReadonlySet<DayKey>;
  feelings: ReadonlyMap<DayKey, Feeling>;
  since: DayKey;
}

function SkyGraph({ today, active, feelings, since, onReady, todayShown, flew }: GraphProps) {
  const box = useRef<HTMLDivElement>(null);
  const stars = useRef<(HTMLSpanElement | null)[]>([]);
  const lines = useRef<(SVGLineElement | null)[]>([]);
  const labels = useRef<Map<string, HTMLSpanElement | null>>(new Map());
  const [size, setSize] = useState({ width: 0, height: 0 });
  const { width, height: HEIGHT } = size;
  const sim = useRef({ alpha: 1, raf: 0, held: undefined as number | undefined, downAt: 0, downX: 0, downY: 0, moved: false });
  const nav = useNav();
  const key = [...active].sort().join(',');

  useEffect(() => {
    const measure = () => setSize({ width: box.current?.clientWidth ?? 0, height: box.current?.clientHeight ?? 0 });
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, []);

  // Rebuilt only when the days themselves change.
  const sky = useMemo<SkyModel | null>(
    () => (width && HEIGHT ? buildSky({ today, active, feelings, since }, width, HEIGHT) : null),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [width, HEIGHT, today, key, since],
  );

  /** Where each star was one step ago, to draw smoothly between steps. */
  const prev = useRef<{ x: number; y: number }[]>([]);

  /**
   * Draws the sky. `t` (0–1) is how far the screen is between the last two physics
   * steps: stars are drawn in between, so the motion is smooth at 60 or 120 frames a
   * second although the layout only steps 30 times a second.
   */
  function paint(s: SkyModel, t = 1) {
    const held = sim.current.held;
    const shown = s.nodes.map((n, i) => {
      const p = prev.current[i];
      // The star under your finger follows it exactly.
      if (!p || i === held || t >= 1) return { ...n };
      return { ...n, x: p.x + (n.x - p.x) * t, y: p.y + (n.y - p.y) * t };
    });
    const lit = held !== undefined ? neighbours(s, held) : undefined;
    shown.forEach((n, i) => {
      const el = stars.current[i];
      if (!el) return;
      const size = STAR_SIZE[n.kind] + (n.today && n.kind !== 'none' ? 8 : 0);
      el.style.transform = `translate3d(${(n.x - size / 2).toFixed(2)}px, ${(n.y - size / 2).toFixed(2)}px, 0)`;
      el.style.opacity = lit && !lit.has(i) ? '0.3' : '1';
    });
    for (const [key, c] of monthCentres({ ...s, nodes: shown })) {
      const el = labels.current.get(key);
      if (!el) continue;
      el.style.transform = `translate3d(${c.x.toFixed(1)}px, ${(c.y - 34).toFixed(1)}px, 0) translateX(-50%)`;
      el.style.opacity = lit ? '0.15' : c.count >= 3 ? '1' : '0';
    }
    s.links.forEach(([a, b], i) => {
      const el = lines.current[i];
      if (!el) return;
      const p = shown[a]!;
      const q = shown[b]!;
      el.setAttribute('x1', p.x.toFixed(1));
      el.setAttribute('y1', p.y.toFixed(1));
      el.setAttribute('x2', q.x.toFixed(1));
      el.setAttribute('y2', q.y.toFixed(1));
      const on = lit && (lit.has(a) && lit.has(b)) && (a === held || b === held);
      el.setAttribute('stroke', on ? 'rgba(255,227,204,0.7)' : lit ? 'rgba(255,227,204,0.07)' : 'rgba(255,227,204,0.18)');
    });
  }

  /**
   * Runs the layout at a fixed 30 steps a second whatever the screen's refresh rate
   * (an iPhone Pro draws 120 frames a second, which made the sky race), and draws every
   * frame in between. Stops when the sky is still.
   */
  function run() {
    const s = sky;
    if (!s || sim.current.raf) return;
    let last = performance.now();
    let pending = 0;
    const frame = (now: number) => {
      pending = Math.min(pending + (now - last), 200);
      last = now;
      while (pending >= STEP_MS) {
        prev.current = s.nodes.map((n) => ({ x: n.x, y: n.y }));
        sim.current.alpha = stepSky(s, sim.current.alpha, width, HEIGHT, sim.current.held !== undefined);
        pending -= STEP_MS;
      }
      const moving = sim.current.alpha > SKY_REST || sim.current.held !== undefined;
      paint(s, moving ? pending / STEP_MS : 1);
      sim.current.raf = moving ? requestAnimationFrame(frame) : 0;
    };
    sim.current.raf = requestAnimationFrame(frame);
  }

  useEffect(() => {
    if (sky) onReady({ sky, width, height: HEIGHT, box: box.current });
  }, [sky, width, HEIGHT, onReady]);

  useEffect(() => {
    if (!sky) return;
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    sim.current.alpha = 1;
    if (reduce) {
      // Lay it out at once, no movement.
      while (sim.current.alpha > SKY_REST) sim.current.alpha = stepSky(sky, sim.current.alpha, width, HEIGHT, false);
      paint(sky);
    } else run();
    return () => {
      cancelAnimationFrame(sim.current.raf);
      sim.current.raf = 0;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sky]);

  function point(e: PointerEvent<HTMLDivElement>) {
    const r = e.currentTarget.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  }

  function down(e: PointerEvent<HTMLDivElement>) {
    if (!sky) return;
    const p = point(e);
    const i = nearestNode(sky, p.x, p.y);
    if (i === undefined) return;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    sim.current.held = i;
    sim.current.downAt = performance.now();
    sim.current.downX = p.x;
    sim.current.downY = p.y;
    sim.current.moved = false;
    const n = sky.nodes[i]!;
    n.fixed = true;
    n.x = p.x;
    n.y = p.y;
    sim.current.alpha = Math.max(sim.current.alpha, 0.5);
    run();
  }

  function move(e: PointerEvent<HTMLDivElement>) {
    if (!sky || sim.current.held === undefined) return;
    const p = point(e);
    if (Math.hypot(p.x - sim.current.downX, p.y - sim.current.downY) > 6) sim.current.moved = true;
    const n = sky.nodes[sim.current.held]!;
    n.x = Math.min(width - 10, Math.max(10, p.x));
    n.y = Math.min(HEIGHT - 10, Math.max(10, p.y));
  }

  function up() {
    if (!sky || sim.current.held === undefined) return;
    const node = sky.nodes[sim.current.held]!;
    // A quick tap (no drag) opens that day.
    if (!sim.current.moved && performance.now() - sim.current.downAt < 350) {
      node.fixed = false;
      sim.current.held = undefined;
      nav.go(`/day/${node.day}`);
      return;
    }
    sky.nodes[sim.current.held]!.fixed = false;
    sim.current.held = undefined;
    sim.current.alpha = Math.max(sim.current.alpha, 0.3);
    run();
  }

  return (
    <div
      ref={box}
      className={styles.graph}
      role="img"
      aria-label={`Your sky: ${active.size} ${active.size === 1 ? 'day' : 'days'} counted. Tap a star to open that day.`}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
    >
      {sky && (
        <>
          <svg className={styles.lines} width={width} height={HEIGHT} aria-hidden="true">
            {sky.links.map((_, i) => (
              <line key={i} ref={(el) => void (lines.current[i] = el)} strokeWidth={1} stroke="rgba(255,227,204,0.18)" />
            ))}
          </svg>
          {[...new Set(sky.nodes.filter((n) => n.kind !== 'none').map((n) => n.day.slice(0, 7)))].map((m) => (
            <span key={m} ref={(el) => void labels.current.set(m, el)} className={styles.month} aria-hidden="true">
              {monthName.format(new Date(`${m}-15T12:00:00`))}
            </span>
          ))}
          {sky.nodes.map((n, i) => {
            const size = STAR_SIZE[n.kind] + (n.today && n.kind !== 'none' ? 8 : 0);
            return (
              <span key={n.day} ref={(el) => void (stars.current[i] = el)} className={styles.star} style={{ width: size, height: size }} aria-hidden="true">
                <svg
                  viewBox="0 0 24 24"
                  width={size}
                  height={size}
                  className={n.today && n.kind !== 'none' ? (todayShown ? (flew ? styles.todayLanded : styles.todayStar) : styles.todayHidden) : undefined}
                >
                  <path d={STAR_PATH} fill={n.today && n.kind !== 'none' ? '#FFE3CC' : FILL[n.kind]} />
                </svg>
                {n.today && n.kind !== 'none' && flew && todayShown && <span className={styles.ring} />}
              </span>
            );
          })}
        </>
      )}
    </div>
  );
}

/**
 * The star from Day counted flies into its place in the sky. It follows today's star while
 * the sky is still settling (a short, finite animation), then hands over to it.
 */
function FlyingStar({
  from,
  target,
  onLand,
}: {
  from: { x: number; y: number; size: number };
  target: { current: { sky: SkyModel; box: HTMLDivElement | null } | null };
  onLand: () => void;
}) {
  const el = useRef<HTMLDivElement>(null);
  const landRef = useRef(onLand);
  landRef.current = onLand;

  useEffect(() => {
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduce) {
      landRef.current();
      return;
    }
    // The page fades in first, then the star is thrown into place: it speeds up, arcs,
    // and slows down as it reaches its spot. Only transform changes (cheap on iPhone).
    const WAIT = 220;
    const FLY = 760;
    const LANDED = 26;
    const start = performance.now();
    let raf = 0;
    const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
    const frame = (now: number) => {
      const node = el.current;
      const t = target.current;
      const todayNode = t?.sky.nodes.find((n) => n.today);
      const rect = t?.box?.getBoundingClientRect();
      if (!node) return;
      const elapsed = now - start;
      const p = Math.min(1, Math.max(0, (elapsed - WAIT) / FLY));
      const k = ease(p);
      const toX = rect && todayNode ? rect.left + todayNode.x : from.x;
      const toY = rect && todayNode ? rect.top + todayNode.y : from.y;
      const scale = (from.size + (LANDED - from.size) * k) / from.size;
      const x = from.x + (toX - from.x) * k;
      const y = from.y + (toY - from.y) * k - Math.sin(Math.PI * k) * 70;
      node.style.transform = `translate3d(${x - from.size / 2}px, ${y - from.size / 2}px, 0) scale(${scale}) rotate(${k * 180}deg)`;
      if (p < 1) raf = requestAnimationFrame(frame);
      else landRef.current();
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [from, target]);

  return (
    <div ref={el} className={styles.flying} style={{ width: from.size, height: from.size, transform: `translate3d(${from.x - from.size / 2}px, ${from.y - from.size / 2}px, 0)` }} aria-hidden="true">
      <Star size={104} variant="gradient" />
    </div>
  );
}
