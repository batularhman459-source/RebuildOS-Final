import { motion } from 'motion/react';
import { useRef, useState } from 'react';
import { Star } from './Star';
import styles from './Intro.module.css';

/** Three cards before setup: the three ideas that make RebuildOS different. Swipe or tap Next. */

const CARDS = [
  {
    key: 'checkin',
    title: 'How’s today?',
    text: 'Each morning, say how today feels. Good, okay or rough: your day adapts to the answer.',
  },
  {
    key: 'one',
    title: 'One thing',
    text: 'Not a to-do list. One thing for your goal, a smaller version on okay days, three tiny things on rough ones.',
  },
  {
    key: 'sky',
    title: 'Your sky',
    text: 'Every day that counts adds a star. Rough days count too, and no star is ever taken away.',
  },
] as const;

function Picture({ k }: { k: (typeof CARDS)[number]['key'] }) {
  if (k === 'checkin')
    return (
      <div className={styles.moods} aria-hidden="true">
        {['Good', 'Okay', 'Rough'].map((m, i) => (
          <span key={m} className={`${styles.mood} ${i === 0 ? styles.moodOn : ''}`}>
            {m}
          </span>
        ))}
      </div>
    );
  if (k === 'one')
    return (
      <div className={styles.one} aria-hidden="true">
        <span className={styles.oneContext}>Get fit</span>
        <span className={styles.oneTitle}>Run 5 km</span>
        <span className={styles.oneDone}>✓ Done</span>
      </div>
    );
  const stars: [number, number, number][] = [
    [30, 70, 16], [70, 40, 12], [110, 80, 18], [150, 30, 10], [190, 70, 14], [230, 45, 18], [130, 130, 12], [80, 120, 10], [200, 125, 14],
  ];
  return (
    <svg className={styles.skyPic} viewBox="0 0 260 160" aria-hidden="true">
      <polyline points={stars.map(([x, y]) => `${x},${y}`).join(' ')} fill="none" stroke="rgba(255,227,204,0.25)" strokeWidth="1" />
      {stars.map(([x, y, s], i) => (
        <path
          key={i}
          transform={`translate(${x - s / 2} ${y - s / 2}) scale(${s / 24})`}
          d="M12 2C12.6 8.2 15.8 11.4 22 12C15.8 12.6 12.6 15.8 12 22C11.4 15.8 8.2 12.6 2 12C8.2 11.4 11.4 8.2 12 2Z"
          fill={i === stars.length - 1 ? '#FFE3CC' : '#F49A70'}
        />
      ))}
    </svg>
  );
}

export function Intro({ onDone, onSkip }: { onDone: () => void; onSkip: () => void }) {
  const [index, setIndex] = useState(0);
  const track = useRef<HTMLDivElement>(null);
  /** While "Next" is scrolling, the scroll position lags behind: trust the target. */
  const target = useRef<number | null>(null);

  function go(i: number) {
    const el = track.current;
    if (!el) return;
    // Count the card straight away, so a quick second tap goes one further.
    setIndex(i);
    target.current = i;
    el.scrollTo({ left: i * el.clientWidth, behavior: 'smooth' });
  }

  return (
    <motion.div className={styles.intro} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.18 } }}>
      <div className={styles.top}>
        <Star size={24} variant="gradient" />
        <button type="button" className={styles.skip} onClick={onSkip}>
          Skip for now
        </button>
      </div>
      <div
        ref={track}
        tabIndex={0}
        className={styles.track}
        role="region"
        aria-roledescription="carousel"
        aria-label="How RebuildOS works"
        onScroll={(e) => {
          const el = e.currentTarget;
          const exact = el.scrollLeft / Math.max(1, el.clientWidth);
          if (target.current !== null) {
            if (Math.abs(exact - target.current) < 0.02) target.current = null;
            return;
          }
          const i = Math.round(exact);
          if (i !== index) setIndex(i);
        }}
      >
        {CARDS.map((c, i) => (
          <section key={c.key} className={styles.card} aria-roledescription="slide" aria-label={`${i + 1} of ${CARDS.length}`}>
            <div className={styles.picture}>
              <Picture k={c.key} />
            </div>
            <h1 className={styles.title}>{c.title}</h1>
            <p className={styles.text}>{c.text}</p>
          </section>
        ))}
      </div>
      <div className={styles.dots} aria-hidden="true">
        {CARDS.map((c, i) => (
          <span key={c.key} className={i === index ? styles.dotOn : ''} />
        ))}
      </div>
      <button type="button" className={styles.primary} onClick={() => (index < CARDS.length - 1 ? go(index + 1) : onDone())}>
        {index < CARDS.length - 1 ? 'Next' : 'Let’s set you up'}
      </button>
    </motion.div>
  );
}
