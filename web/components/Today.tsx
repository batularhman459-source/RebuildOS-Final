"use client";

import { useEffect, useMemo, useRef, useState } from "react";

type Status = "todo" | "active" | "done";

type Task = {
  id: number;
  title: string;
  context: string | null; // "School", "Client", …
  minutes: number | null;
  at: string | null; // planned start, "HH:MM"
  status: Status;
  startedAt: number | null; // ms timestamp, set by Start
};

const START: Task[] = [
  { id: 1, title: "Gym", context: "Health", minutes: 60, at: "07:30", status: "done", startedAt: null },
  { id: 2, title: "Study chapter 3", context: "School", minutes: 25, at: "16:00", status: "todo", startedAt: null },
  { id: 3, title: "Send invoice", context: "Client", minutes: 20, at: "17:30", status: "todo", startedAt: null },
  { id: 4, title: "Reply to the client", context: "Client", minutes: 15, at: null, status: "todo", startedAt: null },
  { id: 5, title: "Read 2 pages", context: "Personal", minutes: 10, at: "21:00", status: "todo", startedAt: null },
];

/* ---------- time helpers ---------- */

// 25 -> "25 min", 70 -> "1h 10m", 60 -> "1h"
function formatDuration(total: number) {
  const h = Math.floor(total / 60);
  const m = total % 60;
  if (h === 0) return `${m} min`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
}

const pad = (n: number) => String(n).padStart(2, "0");
const clock = (d: Date) => `${pad(d.getHours())}:${pad(d.getMinutes())}`;
const toMinutes = (hhmm: string) => Number(hhmm.slice(0, 2)) * 60 + Number(hhmm.slice(3, 5));

function elapsed(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return `${pad(Math.floor(s / 60))}:${pad(s % 60)}`;
}

/* ---------- quick-add parsing ----------
   Trailing tokens, in any order: a duration (10m, 1h, 1h30m), a time (16:00)
   and a context (#school). Whatever is left is the title. */

type Parsed = { title: string; minutes: number | null; at: string | null; context: string | null };

function parseDraft(raw: string): Parsed {
  const words = raw.trim().split(/\s+/).filter(Boolean);
  const out: Parsed = { title: "", minutes: null, at: null, context: null };
  while (words.length > 1) {
    const w = words[words.length - 1];
    const dur = w.match(/^(?:(\d+)h)?(?:(\d+)m(?:in)?)?$/i);
    if (out.minutes === null && dur && (dur[1] || dur[2])) {
      out.minutes = Number(dur[1] ?? 0) * 60 + Number(dur[2] ?? 0);
    } else if (out.at === null && /^([01]\d|2[0-3]):[0-5]\d$/.test(w)) {
      out.at = w;
    } else if (out.context === null && /^#\w+$/.test(w)) {
      out.context = w.slice(1, 2).toUpperCase() + w.slice(2).toLowerCase();
    } else break;
    words.pop();
  }
  out.title = words.join(" ");
  return out;
}

/* Guided order from PLAN.md: timed tasks first (by time), then the rest. */
function byPlan(a: Task, b: Task) {
  if (a.at && b.at) return toMinutes(a.at) - toMinutes(b.at);
  if (a.at) return -1;
  if (b.at) return 1;
  return a.id - b.id;
}

/** "16:00 · 25 min · School", skipping whatever is missing. */
const metaLine = (...parts: (string | null | undefined)[]) => parts.filter(Boolean).join(" · ");

const dateFormat = new Intl.DateTimeFormat("en-US", { weekday: "long", month: "long", day: "numeric" });

/* ---------- screen ---------- */

export default function Today() {
  const [tasks, setTasks] = useState<Task[]>(START);
  const [draft, setDraft] = useState("");
  const [adding, setAdding] = useState(false); // add field focused
  const [now, setNow] = useState<Date | null>(null);
  const [theme, setTheme] = useState<"light" | "dark">("dark");
  const [menuFor, setMenuFor] = useState<number | null>(null);
  const [showDone, setShowDone] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const ordered = useMemo(() => [...tasks].sort(byPlan), [tasks]);
  const open = ordered.filter((t) => t.status !== "done");
  const done = ordered.filter((t) => t.status === "done");
  const active = open.find((t) => t.status === "active");
  const next = active ?? open[0];
  const later = open.filter((t) => t !== next);
  const leftMinutes = open.reduce((s, t) => s + (t.minutes ?? 0), 0);

  // Clock: every second while a task runs (for elapsed time), otherwise every 15 s.
  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), active ? 1000 : 15000);
    return () => clearInterval(id);
  }, [active]);

  useEffect(() => {
    setTheme(document.documentElement.classList.contains("dark") ? "dark" : "light");
  }, []);

  function setStatus(id: number, status: Status) {
    setTasks((all) =>
      all.map((t) => {
        if (t.id === id) return { ...t, status, startedAt: status === "active" ? Date.now() : null };
        // Only one task runs at a time.
        if (status === "active" && t.status === "active") return { ...t, status: "todo", startedAt: null };
        return t;
      }),
    );
  }

  function primaryAction() {
    if (!next) return;
    setStatus(next.id, next.status === "active" ? "done" : "active");
  }

  // Keyboard: N = add, S = start / complete the next task, Esc = close menu.
  const primaryRef = useRef(primaryAction);
  primaryRef.current = primaryAction;
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") return setMenuFor(null);
      const el = e.target as HTMLElement;
      if (el.closest("input, textarea, [contenteditable]") || e.metaKey || e.ctrlKey || e.altKey) return;
      const k = e.key.toLowerCase();
      if (k === "n") {
        e.preventDefault();
        inputRef.current?.focus();
      } else if (k === "s") {
        e.preventDefault();
        primaryRef.current();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Close the row menu on any press outside it (mouse or touch).
  useEffect(() => {
    if (menuFor === null) return;
    const close = (e: PointerEvent) => {
      if (!(e.target as HTMLElement).closest("[data-menu]")) setMenuFor(null);
    };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, [menuFor]);

  function toggleTheme() {
    const t = theme === "dark" ? "light" : "dark";
    document.documentElement.classList.toggle("dark", t === "dark");
    try {
      localStorage.setItem("theme", t);
    } catch {}
    setTheme(t);
  }

  const parsed = parseDraft(draft);
  const parsedHint = metaLine(parsed.at, parsed.minutes !== null ? formatDuration(parsed.minutes) : null, parsed.context);

  function addTask(e: React.FormEvent) {
    e.preventDefault();
    if (!parsed.title) return;
    setTasks((all) => [...all, { id: Date.now(), status: "todo", startedAt: null, ...parsed }]);
    setDraft("");
  }

  function rowProps(t: Task) {
    return {
      task: t,
      menuOpen: menuFor === t.id,
      onMenu: () => setMenuFor(menuFor === t.id ? null : t.id),
      onToggle: () => {
        setStatus(t.id, t.status === "done" ? "todo" : "done");
        setMenuFor(null);
      },
      onStart: () => {
        setStatus(t.id, "active");
        setMenuFor(null);
      },
      onDelete: () => {
        setTasks((all) => all.filter((x) => x.id !== t.id));
        setMenuFor(null);
      },
    };
  }

  return (
    <div className="min-h-dvh bg-canvas text-fg">
      <TopBar theme={theme} onToggleTheme={toggleTheme} />

      <main className="mx-auto max-w-[640px] px-5 pt-6 pb-24">
        <h1 className="sr-only">Today</h1>
        <p className="text-[13px] leading-5 text-fg-2">
          {now ? <time dateTime={now.toISOString().slice(0, 10)}>{dateFormat.format(now)}</time> : " "}
        </p>

        {next ? (
          <Hero task={next} now={now} onPrimary={primaryAction} />
        ) : (
          <p className="mt-10 text-[15px] leading-5 text-fg-2">Nothing left for today</p>
        )}

        {ordered.length > 0 && <Progress done={done.length} total={ordered.length} leftMinutes={leftMinutes} />}

        <section aria-labelledby="later-label" className="mt-12">
          <h2 id="later-label" className="text-[13px] leading-5 text-fg-3">
            Later today
          </h2>
          <ul className="mt-2">
            {later.map((t) => (
              <TaskRow key={t.id} {...rowProps(t)} />
            ))}
          </ul>

          <form onSubmit={addTask}>
            <label className="flex min-h-14 items-center gap-4">
              <span className="flex w-[22px] shrink-0 justify-center text-fg-3" aria-hidden="true">
                <PlusIcon />
              </span>
              <span className="sr-only">Add task</span>
              <input
                ref={inputRef}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onFocus={() => setAdding(true)}
                onBlur={() => setAdding(false)}
                placeholder={adding ? "e.g. Read 10m 21:00 #personal" : "Add task"}
                enterKeyHint="done"
                className="min-w-0 flex-1 bg-transparent text-[16px] leading-6 text-fg outline-none placeholder:text-fg-3"
              />
              {draft && parsedHint && (
                <span className="shrink-0 text-[13px] leading-5 text-fg-3 tabular-nums" aria-live="polite">
                  {parsedHint}
                </span>
              )}
            </label>
          </form>

          {done.length > 0 && (
            <div className="mt-8">
              <button
                type="button"
                aria-expanded={showDone}
                onClick={() => setShowDone((v) => !v)}
                className="text-[13px] leading-5 text-fg-3 transition-colors hover:text-fg-2"
              >
                {done.length} completed
              </button>
              {showDone && (
                <ul className="mt-2">
                  {done.map((t) => (
                    <TaskRow key={t.id} {...rowProps(t)} />
                  ))}
                </ul>
              )}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

/* ---------- header ---------- */

function TopBar({ theme, onToggleTheme }: { theme: "light" | "dark"; onToggleTheme: () => void }) {
  return (
    <header>
      <nav className="mx-auto flex h-14 max-w-[640px] items-center gap-6 px-5" aria-label="Main">
        <span className="font-display text-[18px] leading-6 font-medium">Lysen</span>
        <div className="flex items-center gap-4 text-[15px] leading-5">
          <a href="/" aria-current="page" className="text-fg">
            Today
          </a>
          {["Focus", "Log"].map((label) => (
            <span key={label} aria-disabled="true" title="Not built yet" className="text-fg-3">
              {label}
            </span>
          ))}
        </div>
        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
          className="-mr-2 ml-auto flex h-10 w-10 items-center justify-center text-fg-2 transition-colors hover:text-fg"
        >
          {theme === "dark" ? <SunIcon /> : <MoonIcon />}
        </button>
      </nav>
    </header>
  );
}

/* ---------- hero: the next task ---------- */

/** Pixel-font number. Each digit gets a fixed-width box so a live timer doesn't jump. */
function PixelNumber({ value, label, live }: { value: string; label: string; live: boolean }) {
  return (
    <span role="timer" aria-label={label} className={`font-pixel text-[36px] leading-none ${live ? "text-fg" : "text-fg-2"}`}>
      {value.split("").map((c, i) =>
        /\d/.test(c) ? (
          <span key={i} aria-hidden="true" className="inline-block w-[0.7em] text-center">
            {c}
          </span>
        ) : (
          <span key={i} aria-hidden="true">
            {c}
          </span>
        ),
      )}
    </span>
  );
}

function Hero({ task, now, onPrimary }: { task: Task; now: Date | null; onPrimary: () => void }) {
  const running = task.status === "active" && task.startedAt !== null;
  const nowMs = now?.getTime() ?? Date.now();
  const start = running ? clock(new Date(task.startedAt!)) : task.at;

  // The big number: the planned length before you start ("25:00", in grey so the title and
  // Start come first), the time worked while running (in primary, because it's live).
  const big = running ? elapsed(nowMs - task.startedAt!) : task.minutes !== null ? `${pad(task.minutes)}:00` : null;
  // The meta line leaves out the length when the big number already shows it.
  const metaMinutes = running && task.minutes !== null ? formatDuration(task.minutes) : null;

  return (
    <section aria-labelledby="next-title" className="mt-10">
      <p className="text-[13px] leading-5 text-fg-3">{running ? "In progress" : "Next"}</p>
      <h2 id="next-title" className="mt-2 font-display text-[32px] leading-[1.1] font-medium tracking-[-0.02em] text-fg">
        {task.title}
      </h2>
      <p className="mt-3 text-[15px] leading-5 text-fg-2">{metaLine(start, metaMinutes, task.context)}</p>
      <div className={`mt-8 flex items-center gap-4 ${big ? "justify-between" : "justify-end"}`}>
        {big && (
          <PixelNumber
            value={big}
            label={running ? `${big} worked` : `Planned length ${formatDuration(task.minutes!)}`}
            live={running}
          />
        )}
        <button
          type="button"
          onClick={onPrimary}
          title={running ? "Complete (S)" : "Start (S)"}
          className="h-11 shrink-0 rounded-full bg-accent px-7 text-[15px] font-medium text-on-accent transition-opacity hover:opacity-85"
        >
          {running ? "Complete" : "Start"}
        </button>
      </div>
    </section>
  );
}

/* ---------- progress ---------- */

function Progress({ done, total, leftMinutes }: { done: number; total: number; leftMinutes: number }) {
  return (
    <section aria-label="Progress" className="mt-12">
      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={done}
        aria-label={`${done} of ${total} tasks done`}
        className="h-[2px] bg-track"
      >
        <div className="h-full bg-fg transition-[width] duration-300" style={{ width: `${(done / total) * 100}%` }} />
      </div>
      <p className="mt-3 text-[13px] leading-5 text-fg-2 tabular-nums">
        {metaLine(`${done} of ${total} done`, leftMinutes > 0 ? `${formatDuration(leftMinutes)} left` : null)}
      </p>
    </section>
  );
}

/* ---------- task rows ---------- */

function TaskRow({
  task,
  menuOpen,
  onMenu,
  onToggle,
  onStart,
  onDelete,
}: {
  task: Task;
  menuOpen: boolean;
  onMenu: () => void;
  onToggle: () => void;
  onStart: () => void;
  onDelete: () => void;
}) {
  const done = task.status === "done";
  const running = task.status === "active";

  // Touch: hold a row for half a second to open its menu.
  const press = useRef<{ timer: number; x: number; y: number } | null>(null);
  const longPressed = useRef(false);
  function cancelPress() {
    if (press.current) clearTimeout(press.current.timer);
    press.current = null;
  }
  function onPointerDown(e: React.PointerEvent) {
    if (e.pointerType !== "touch") return;
    longPressed.current = false;
    press.current = {
      x: e.clientX,
      y: e.clientY,
      timer: window.setTimeout(() => {
        longPressed.current = true;
        navigator.vibrate?.(10);
        onMenu();
      }, 500),
    };
  }
  function onPointerMove(e: React.PointerEvent) {
    const p = press.current;
    if (p && Math.hypot(e.clientX - p.x, e.clientY - p.y) > 10) cancelPress();
  }

  const meta = metaLine(task.minutes !== null ? formatDuration(task.minutes) : null, task.context);

  return (
    <li
      data-menu
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={cancelPress}
      onPointerCancel={cancelPress}
      onContextMenu={(e) => {
        // Right-click on desktop, and the system long-press on touch, open the row menu.
        e.preventDefault();
        if (!longPressed.current) onMenu();
      }}
      onClickCapture={(e) => {
        // The finger lifting after a long press must not also tick the task.
        if (longPressed.current) {
          e.preventDefault();
          e.stopPropagation();
          longPressed.current = false;
        }
      }}
      className="group relative flex min-h-14 items-center gap-4 border-b border-divider py-2 select-none [-webkit-touch-callout:none]"
    >
      <button
        type="button"
        role="checkbox"
        aria-checked={done}
        aria-label={`${task.title}: mark ${done ? "not done" : "done"}`}
        onClick={onToggle}
        className={`flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full border-[1.5px] transition-colors ${
          done ? "border-fg-3 bg-fg-3 text-canvas" : "border-fg-3 hover:border-fg-2"
        }`}
      >
        {done && <CheckIcon />}
      </button>

      <div className="min-w-0 flex-1">
        <p className={`truncate text-[16px] leading-6 ${done ? "text-fg-3 line-through" : "text-fg"}`}>
          {task.title}
          {running && <span className="sr-only"> (in progress)</span>}
        </p>
        {meta && <p className="truncate text-[13px] leading-5 text-fg-3">{meta}</p>}
      </div>

      {task.at && (
        <time className={`shrink-0 text-[13px] leading-5 tabular-nums ${done ? "text-fg-3" : "text-fg-2"}`}>{task.at}</time>
      )}

      {/* Desktop: "…" appears on hover or keyboard focus. Touch: hidden, the row's long press opens the menu. */}
      <button
        type="button"
        aria-label={`Options for ${task.title}`}
        aria-haspopup="menu"
        aria-expanded={menuOpen}
        onClick={onMenu}
        className={`sr-only [@media(hover:hover)]:not-sr-only [@media(hover:hover)]:-mr-2 [@media(hover:hover)]:flex [@media(hover:hover)]:h-8 [@media(hover:hover)]:w-8 [@media(hover:hover)]:shrink-0 [@media(hover:hover)]:items-center [@media(hover:hover)]:justify-center [@media(hover:hover)]:text-fg-3 [@media(hover:hover)]:transition-opacity [@media(hover:hover)]:hover:text-fg ${
          menuOpen ? "" : "[@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:opacity-100 [@media(hover:hover)]:focus-visible:opacity-100"
        }`}
      >
        <DotsIcon />
      </button>

      {menuOpen && (
        <div role="menu" className="absolute top-[calc(100%-4px)] right-0 z-10 w-44 rounded-xl border border-divider bg-surface p-1 text-[15px]">
          {!done && !running && <MenuItem onClick={onStart}>Start</MenuItem>}
          <MenuItem onClick={onToggle}>{done ? "Mark not done" : "Mark done"}</MenuItem>
          <MenuItem onClick={onDelete}>Delete</MenuItem>
        </div>
      )}
    </li>
  );
}

/* ---------- small parts ---------- */

function MenuItem({ onClick, children }: { onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      role="menuitem"
      onClick={onClick}
      className="block w-full rounded-lg px-3 py-2 text-left text-fg transition-colors hover:bg-divider"
    >
      {children}
    </button>
  );
}

const icon = { fill: "none", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round" } as const;

function CheckIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
      <path d="M2.5 6.2 4.8 8.5 9.5 3.5" strokeWidth="1.6" {...icon} />
    </svg>
  );
}
function DotsIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
      <circle cx="3.5" cy="8" r="1.25" />
      <circle cx="8" cy="8" r="1.25" />
      <circle cx="12.5" cy="8" r="1.25" />
    </svg>
  );
}
function PlusIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 5v14M5 12h14" strokeWidth="1.8" {...icon} />
    </svg>
  );
}
function SunIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="4" strokeWidth="1.5" {...icon} />
      <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" strokeWidth="1.5" {...icon} />
    </svg>
  );
}
function MoonIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5Z" strokeWidth="1.5" {...icon} />
    </svg>
  );
}
