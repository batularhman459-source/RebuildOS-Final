import { AnimatePresence, motion, type Variants } from 'motion/react';
import { EASE_OUT } from '../app/motion';
import { useId, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Stage } from '../components/Stage';
import { Star } from '../components/Star';
import { AREAS, areaById } from '../core/areas';
import { MINIMUM_SUGGESTIONS } from '../core/rebuild';
import type { AreaId, HabitSchedule } from '../core/types';
import { completeSetup, markSetupDone } from '../data/setup';
import { markStarted, setName } from '../data/profile';
import { Intro } from '../components/Intro';
import { useDay } from '../app/day';
import { markTourDue } from '../data/tour';
import styles from './Setup.module.css';

type Key = AreaId | 'own';
const ease = EASE_OUT;

const ICONS: Record<Key, string> = {
  fitness: 'M6 7v10 M18 7v10 M3 10v4 M21 10v4 M6 12h12',
  study: 'M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5z M4 5.5v16',
  money: 'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18z M14.5 9.5c-.5-1-1.5-1.5-2.5-1.5-1.4 0-2.5.8-2.5 2s1.1 1.6 2.5 2 2.5.8 2.5 2-1.1 2-2.5 2c-1 0-2-.5-2.5-1.5 M12 6.5v1.5 M12 16v1.5',
  project: 'M5 19l3-1 8-8a2.8 2.8 0 0 0-4-4l-8 8-1 3z M14 6l4 4',
  skill: 'M9 18V6l10-2v12 M9 18a2.5 2.5 0 1 1-5 0a2.5 2.5 0 1 1 5 0z M19 16a2.5 2.5 0 1 1-5 0a2.5 2.5 0 1 1 5 0z',
  mind: 'M5 19c0-8 6-14 14-14 0 8-6 14-14 14z M5 19l7-7',
  sleep: 'M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z',
  social: 'M9 11a3.5 3.5 0 1 0 0-7a3.5 3.5 0 1 0 0 7z M2.5 20a6.5 6.5 0 0 1 13 0 M16 4.5a3.5 3.5 0 0 1 0 6.5 M18 14a6 6 0 0 1 3.5 6',
  own: 'M12 5v14 M5 12h14',
};

const OPTIONS: { key: Key; label: string }[] = [...AREAS.map((a) => ({ key: a.id as Key, label: a.label })), { key: 'own', label: 'Something else' }];

const grid: Variants = { show: { transition: { staggerChildren: 0.04, delayChildren: 0.12 } } };
const tile: Variants = { hidden: { opacity: 0, y: 10 }, show: { opacity: 1, y: 0, transition: { duration: 0.4, ease } } };

/** Habits anyone might want, offered after the area's own. */
const COMMON_HABITS: { title: string; schedule: HabitSchedule }[] = [
  { title: 'Drink enough water', schedule: { kind: 'daily' } },
  { title: 'Read 10 pages', schedule: { kind: 'daily' } },
  { title: 'No phone in bed', schedule: { kind: 'daily' } },
];

interface TaskPick {
  title: string;
  smaller?: string;
  minutes?: number;
  on: boolean;
  own?: boolean;
}

interface HabitPick {
  title: string;
  schedule: HabitSchedule;
  on: boolean;
}

const scheduleLabel = (s: HabitSchedule) => (s.kind === 'daily' ? 'Every day' : `${s.times} times a week`);

type Step = 'intro' | 'name' | 'area' | 'goal' | 'tasks' | 'habits';

/**
 * First-time setup: your name, what you want to change, your goal, its first tasks (pick
 * suggestions, add your own) and habits to keep. Then a short tour on the real Today.
 * Everything can be changed later in Plan.
 */
export function Setup() {
  const navigate = useNavigate();
  const [step, setStep] = useState<Step>('intro');
  const [name, setNameValue] = useState('');
  const today = useDay();
  const [picked, setPicked] = useState<Key | null>(null);
  const [goal, setGoal] = useState('');
  const [tasks, setTasks] = useState<TaskPick[]>([]);
  const [habits, setHabits] = useState<HabitPick[]>([]);
  const [saving, setSaving] = useState(false);
  const area = picked && picked !== 'own' ? areaById(picked) : undefined;

  function pick(k: Key) {
    if (picked) return;
    setPicked(k);
    const a = k === 'own' ? undefined : areaById(k);
    setGoal(a?.goals[0] ?? '');
    setTasks((a?.ideas ?? []).map((i, n) => ({ ...i, on: n < 3 })));
    const own = a?.habits ?? [];
    setHabits([...own.map((h, n) => ({ ...h, on: n === 0 })), ...COMMON_HABITS.filter((c) => !own.some((h) => h.title === c.title)).map((h) => ({ ...h, on: false }))]);
    window.setTimeout(() => setStep('goal'), 280);
  }

  async function skip() {
    await markSetupDone();
    await markStarted(today);
    navigate('/', { replace: true });
  }

  async function finish() {
    setSaving(true);
    await completeSetup({
      goals: [
        {
          title: goal,
          area: area?.id,
          // Your own tasks first: the first one is today's main thing.
          tasks: [...tasks.filter((t) => t.on && t.own), ...tasks.filter((t) => t.on && !t.own)].map((t) => ({ title: t.title, smaller: t.smaller, minutes: t.minutes })),
          habits: habits.filter((h) => h.on).map(({ title, schedule }) => ({ title, schedule })),
        },
      ],
      minimum: { includeGoalStep: true, items: [...(area?.minimum.slice(0, 1) ?? []), ...MINIMUM_SUGGESTIONS].filter((v, i, a) => a.indexOf(v) === i).slice(0, 2) },
    });
    await markStarted(today);
    await markTourDue();
    navigate('/', { replace: true });
  }

  const backTo = (s: Step) => (
    <button
      type="button"
      className={styles.back}
      aria-label="Back"
      onClick={() => {
        if (s === 'area') setPicked(null);
        setStep(s);
      }}
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M15 5l-7 7 7 7" />
      </svg>
    </button>
  );
  const rise = (delay = 0) => ({ initial: { opacity: 0, y: 10 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.4, delay, ease } });
  const leave = { exit: { opacity: 0, transition: { duration: 0.15 } } };

  return (
    <div className={styles.root}>
      <Stage glowTop="88%" aria-label="Setup">
        <AnimatePresence mode="wait">
          {step === 'intro' ? (
            <Intro key="intro" onDone={() => setStep('name')} onSkip={() => void skip()} />
          ) : step === 'name' ? (
            <motion.form
              key="name"
              className={styles.step}
              {...leave}
              onSubmit={async (e) => {
                e.preventDefault();
                await setName(name);
                setStep('area');
              }}
            >
              <motion.div className={styles.head} {...rise()}>
                <Star size={28} variant="gradient" />
                <h1 className={styles.title}>What should we call you?</h1>
                <p className={styles.text}>Just your first name. It stays on this phone.</p>
              </motion.div>
              <label htmlFor="setup-name" className="visually-hidden">
                Your name
              </label>
              <motion.input
                {...rise(0.06)}
                id="setup-name"
                className={`${styles.goalInput} ${styles.nameInput}`}
                value={name}
                onChange={(e) => setNameValue(e.target.value)}
                placeholder="Your name"
                autoComplete="given-name"
                maxLength={40}
                enterKeyHint="next"
              />
              <div className={styles.fill} />
              <button type="submit" className={styles.primary}>
                {name.trim() ? 'Next' : 'Skip'}
              </button>
            </motion.form>
          ) : step === 'area' ? (
            <motion.div key="areas" className={styles.step} {...leave}>
              <motion.div className={styles.head} {...rise()}>
                <Star size={28} variant="gradient" />
                <h1 className={styles.title}>What do you want to change?</h1>
                <p className={styles.text}>Pick one to start. You can add more goals later.</p>
              </motion.div>
              <motion.div className={styles.areaGrid} role="group" aria-label="Life areas" initial="hidden" animate="show" variants={grid}>
                {OPTIONS.map(({ key, label }) => (
                  <motion.button
                    key={key}
                    type="button"
                    variants={tile}
                    className={`${styles.areaCard} ${picked === key ? styles.areaOn : ''}`}
                    aria-pressed={picked === key}
                    onClick={() => pick(key)}
                  >
                    <span className={styles.areaIcon}>
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d={ICONS[key]} />
                      </svg>
                    </span>
                    <span className={styles.areaLabel}>{label}</span>
                  </motion.button>
                ))}
              </motion.div>
              <button type="button" className={styles.skip} onClick={() => void skip()}>
                Skip setup
              </button>
            </motion.div>
          ) : step === 'goal' ? (
            <motion.form
              key="goal"
              className={styles.step}
              {...leave}
              onSubmit={(e) => {
                e.preventDefault();
                if (goal.trim()) setStep('tasks');
              }}
            >
              {backTo('area')}
              <motion.div className={styles.head} {...rise()}>
                <p className={styles.kicker}>{area?.label ?? 'Your own goal'}</p>
                <h1 className={styles.title}>Your goal</h1>
                <p className={styles.text}>What do you want to get to? Pick one or write your own.</p>
              </motion.div>
              <motion.div className={styles.goalBox} {...rise(0.06)}>
                <label htmlFor="setup-goal" className="visually-hidden">
                  Your goal
                </label>
                <input
                  id="setup-goal"
                  className={styles.goalInput}
                  value={goal}
                  onChange={(e) => setGoal(e.target.value)}
                  placeholder="e.g. Pass my driving test"
                  maxLength={100}
                  enterKeyHint="next"
                />
                {area && (
                  <div className={styles.chips} role="group" aria-label="Other goals">
                    {area.goals.map((g) => (
                      <button key={g} type="button" className={styles.chip} aria-pressed={goal === g} onClick={() => setGoal(g)}>
                        {g}
                      </button>
                    ))}
                  </div>
                )}
              </motion.div>
              <div className={styles.fill} />
              <button type="submit" className={styles.primary} disabled={!goal.trim()}>
                Next
              </button>
            </motion.form>
          ) : step === 'tasks' ? (
            <motion.div key="tasks" className={styles.step} {...leave}>
              {backTo('goal')}
              <motion.div className={styles.head} {...rise()}>
                <p className={styles.kicker}>{goal}</p>
                <h1 className={styles.title}>Your first tasks</h1>
                <p className={styles.text}>Steps towards your goal. Each day, Today gives you one of them. Add your own, or pick ideas.</p>
              </motion.div>
              <motion.div {...rise(0.06)}>
                <AddField
                  label="Add your own task"
                  placeholder="Add your own task"
                  onAdd={(title) => setTasks((ts) => [{ title, on: true, own: true }, ...ts])}
                />
              </motion.div>
              {tasks.length > 0 && (
                <motion.ul className={styles.pickList} aria-label="Tasks" {...rise(0.12)}>
                  {tasks.map((t, i) => (
                    <li key={`${t.title}-${i}`}>
                      <PickRow
                        on={t.on}
                        title={t.title}
                        sub={t.own ? 'Your task' : t.smaller ? `Okay day: ${t.smaller}` : undefined}
                        onToggle={() => setTasks((ts) => ts.map((x, n) => (n === i ? { ...x, on: !x.on } : x)))}
                      />
                    </li>
                  ))}
                </motion.ul>
              )}
              <div className={styles.fill} />
              <button type="button" className={styles.primary} onClick={() => setStep('habits')}>
                {tasks.some((t) => t.on) ? 'Next' : 'Skip for now'}
              </button>
            </motion.div>
          ) : (
            <motion.div key="habits" className={styles.step} {...leave}>
              {backTo('tasks')}
              <motion.div className={styles.head} {...rise()}>
                <h1 className={styles.title}>Habits to keep</h1>
                <p className={styles.text}>Small things you want to do regularly. You tick them off on Today.</p>
              </motion.div>
              <motion.div {...rise(0.06)}>
                <AddField
                  label="Add your own habit"
                  placeholder="Add your own habit"
                  withSchedule
                  onAdd={(title, schedule) => setHabits((hs) => [{ title, schedule: schedule ?? { kind: 'daily' }, on: true }, ...hs])}
                />
              </motion.div>
              <motion.ul className={styles.pickList} aria-label="Habits" {...rise(0.12)}>
                {habits.map((h, i) => (
                  <li key={`${h.title}-${i}`}>
                    <PickRow on={h.on} title={h.title} sub={scheduleLabel(h.schedule)} onToggle={() => setHabits((hs) => hs.map((x, n) => (n === i ? { ...x, on: !x.on } : x)))} />
                  </li>
                ))}
              </motion.ul>
              <div className={styles.fill} />
              <button type="button" className={styles.primary} disabled={saving} onClick={() => void finish()}>
                Let’s go
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </Stage>
    </div>
  );
}

/** A suggestion you can tick on or off. */
function PickRow({ on, title, sub, onToggle }: { on: boolean; title: string; sub?: string; onToggle: () => void }) {
  return (
    <button type="button" className={`${styles.pickRow} ${on ? styles.pickOn : ''}`} aria-pressed={on} onClick={onToggle}>
      <span className={styles.check} aria-hidden="true">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M5 12.5l4.5 4.5L19 7.5" />
        </svg>
      </span>
      <span className={styles.pickText}>
        <span className={styles.pickTitle}>{title}</span>
        {sub && <span className={styles.pickSub}>{sub}</span>}
      </span>
    </button>
  );
}

/** A text field with an Add button; habits also pick how often. */
function AddField({ label, placeholder, withSchedule, onAdd }: { label: string; placeholder: string; withSchedule?: boolean; onAdd: (title: string, schedule?: HabitSchedule) => void }) {
  const [value, setValue] = useState('');
  const [weekly, setWeekly] = useState(false);
  const id = useId();
  return (
    <form
      className={styles.addBox}
      onSubmit={(e) => {
        e.preventDefault();
        const title = value.trim();
        if (!title) return;
        onAdd(title, withSchedule ? (weekly ? { kind: 'weekly', times: 3 } : { kind: 'daily' }) : undefined);
        setValue('');
      }}
    >
      <div className={styles.addRow}>
        <label htmlFor={id} className="visually-hidden">
          {label}
        </label>
        <input id={id} className={styles.addInput} value={value} onChange={(e) => setValue(e.target.value)} placeholder={placeholder} maxLength={100} enterKeyHint="done" />
        <button type="submit" className={styles.addButton} disabled={!value.trim()} aria-label="Add">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true">
            <path d="M12 5v14M5 12h14" />
          </svg>
        </button>
      </div>
      {withSchedule && value.trim() && (
        <div className={styles.chips} role="group" aria-label="How often">
          <button type="button" className={styles.chip} aria-pressed={!weekly} onClick={() => setWeekly(false)}>
            Every day
          </button>
          <button type="button" className={styles.chip} aria-pressed={weekly} onClick={() => setWeekly(true)}>
            3 times a week
          </button>
        </div>
      )}
    </form>
  );
}
