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

function formatDuration(total: number) {
  const h = Math.floor(total / 60);
  const m = total % 60;
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
}

const pad = (n: number) => String(n).padStart(2, "0");
const clock = (d: Date) => `${pad(d.getHours())}:${pad(d.getMinutes())}`;
const toMinutes = (hhmm: string) => Number(hhmm.slice(0, 2)) * 60 + Number(hhmm.slice(3, 5));
const fromMinutes = (m: number) => `${pad(Math.floor(m / 60) % 24)}:${pad(m % 60)}`;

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

const dateFormat = new Intl.DateTimeFormat("en-US", { weekday: "short", month: "short", day: "numeric" });

/* ---------- screen ---------- */

export default function Today() {
  const [tasks, setTasks] = useState<Task[]>(START);
  const [draft, setDraft] = useState("");
  const [now, setNow] = useState<Date | null>(null);
  const [theme, setTheme] = useState<"light" | "dark">("dark");
  const [menuFor, setMenuFor] = useState<number | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const ordered = useMemo(() => [...tasks].sort(byPlan), [tasks]);
  const open = ordered.filter((t) => t.status !== "done");
  const active = open.find((t) => t.status === "active");
  const next = active ?? open[0];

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

  // Close the options menu on any click outside it.
  useEffect(() => {
    if (menuFor === null) return;
    const close = (e: MouseEvent) => {
      if (!(e.target as HTMLElement).closest("[data-menu]")) setMenuFor(null);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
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

  function addTask(e: React.FormEvent) {
    e.preventDefault();
    if (!parsed.title) return;
    setTasks((all) => [...all, { id: Date.now(), status: "todo", startedAt: null, ...parsed }]);
    setDraft("");
  }

  return (
    <div className="min-h-dvh bg-canvas text-fg">
      <TopBar theme={theme} onToggleTheme={toggleTheme} />

      <main className="mx-auto max-w-[680px] px-4 pt-8 pb-16">
        <div className="flex items-baseline justify-between">
          <h1 className="text-[28px] leading-8 font-medium tracking-[-0.03em]">
            {now ? <time dateTime={now.toISOString().slice(0, 10)}>{dateFormat.format(now)}</time> : "Today"}
          </h1>
          <p className="font-mono text-[13px] text-fg-2" aria-label="Current time">
            {now ? clock(now) : "--:--"}
          </p>
        </div>

        <StatusStrip tasks={ordered} now={now} />

        {next && <NextModule task={next} now={now} onPrimary={primaryAction} />}

        <section aria-labelledby="tasks-label" className="mt-8">
          <div className="flex h-8 items-center gap-3 border-b border-line-subtle px-2 text-[11px] font-medium tracking-[0.04em] text-fg-3 uppercase">
            <span className="w-4" aria-hidden="true" />
            <h2 id="tasks-label" className="flex-1 text-fg-2">
              Tasks
            </h2>
            <span className="hidden w-[84px] sm:block">Context</span>
            <span className="w-11 text-right">At</span>
            <span className="w-10 text-right">Dur</span>
            <span className="w-6 [@media(hover:hover)]:w-[52px]" aria-hidden="true" />
          </div>

          {ordered.length === 0 ? (
            <p className="border-b border-line-subtle px-2 py-6 text-[14px] text-fg-2">No tasks scheduled</p>
          ) : (
            <ul>
              {ordered.map((t) => (
                <TaskRow
                  key={t.id}
                  task={t}
                  menuOpen={menuFor === t.id}
                  onMenu={() => setMenuFor(menuFor === t.id ? null : t.id)}
                  onToggle={() => setStatus(t.id, t.status === "done" ? "todo" : "done")}
                  onStart={() => {
                    setStatus(t.id, "active");
                    setMenuFor(null);
                  }}
                  onDelete={() => {
                    setTasks((all) => all.filter((x) => x.id !== t.id));
                    setMenuFor(null);
                  }}
                />
              ))}
            </ul>
          )}

          <form onSubmit={addTask} className="mt-3">
            <label className="flex h-10 items-center gap-2 rounded-lg border border-line bg-canvas pr-2 pl-3 transition-colors focus-within:border-line-strong hover:border-line-strong">
              <PlusIcon />
              <span className="sr-only">Add task</span>
              <input
                ref={inputRef}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="Add task…"
                className="min-w-0 flex-1 bg-transparent text-[14px] text-fg outline-none placeholder:text-fg-3"
              />
              {parsed.context && <Chip>#{parsed.context.toLowerCase()}</Chip>}
              {parsed.at && <Chip>{parsed.at}</Chip>}
              {parsed.minutes !== null && <Chip>{formatDuration(parsed.minutes)}</Chip>}
              <Kbd>↵</Kbd>
            </label>
            <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[12px] text-fg-3">
              <span>
                Ends with <span className="font-mono text-fg-2">10m</span>, <span className="font-mono text-fg-2">16:00</span> or{" "}
                <span className="font-mono text-fg-2">#school</span>
              </span>
              <span className="hidden sm:inline">
                <Kbd>N</Kbd> add · <Kbd>S</Kbd> start
              </span>
            </p>
          </form>
        </section>
      </main>
    </div>
  );
}

/* ---------- top bar ---------- */

function TopBar({ theme, onToggleTheme }: { theme: "light" | "dark"; onToggleTheme: () => void }) {
  return (
    <header className="h-12 border-b border-line-subtle">
      <nav className="mx-auto flex h-full max-w-[680px] items-center gap-5 px-4" aria-label="Main">
        <span className="text-[13px] font-semibold tracking-[0.04em] uppercase">Lysen</span>
        <span className="h-4 w-px bg-line" aria-hidden="true" />
        <div className="flex items-center gap-1 text-[13px]">
          <a href="/" aria-current="page" className="rounded-lg border border-line bg-surface px-2.5 py-1 text-fg">
            Today
          </a>
          {["Focus", "Log"].map((label) => (
            <span key={label} aria-disabled="true" title="Not built yet" className="px-2.5 py-1 text-fg-3">
              {label}
            </span>
          ))}
        </div>
        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
          className="ml-auto flex h-8 w-8 items-center justify-center rounded-lg border border-line text-fg-2 transition-colors hover:border-line-strong hover:bg-hover hover:text-fg"
        >
          {theme === "dark" ? <SunIcon /> : <MoonIcon />}
        </button>
      </nav>
    </header>
  );
}

/* ---------- 1. status strip ---------- */

function StatusStrip({ tasks, now }: { tasks: Task[]; now: Date | null }) {
  const weight = (t: Task) => t.minutes ?? 15; // untimed tasks still get a visible segment
  const total = tasks.reduce((s, t) => s + weight(t), 0);
  const doneTasks = tasks.filter((t) => t.status === "done");
  const doneWeight = doneTasks.reduce((s, t) => s + weight(t), 0);
  const pct = total ? Math.round((doneWeight / total) * 100) : 0;
  const leftMinutes = tasks.filter((t) => t.status !== "done").reduce((s, t) => s + (t.minutes ?? 0), 0);

  // Current block: the planned window you're inside now, else the gap until the next one.
  let block = "—";
  const running = tasks.find((t) => t.status === "active" && t.startedAt !== null);
  if (running) {
    const start = new Date(running.startedAt!);
    block = running.minutes ? `${clock(start)}–${clock(new Date(running.startedAt! + running.minutes * 60000))}` : `${clock(start)}–`;
  } else if (now) {
    const m = now.getHours() * 60 + now.getMinutes();
    const windows = tasks
      .filter((t) => t.at && t.minutes && t.status !== "done")
      .map((t) => ({ start: toMinutes(t.at!), end: toMinutes(t.at!) + t.minutes! }))
      .sort((a, b) => a.start - b.start);
    const inside = windows.find((w) => m >= w.start && m < w.end);
    const upcoming = windows.find((w) => w.start > m);
    block = inside
      ? `${fromMinutes(inside.start)}–${fromMinutes(inside.end)}`
      : upcoming
        ? `Free → ${fromMinutes(upcoming.start)}`
        : "Free";
  }

  const metrics = [
    { label: "Done", value: `${pct}%` },
    { label: "Tasks", value: `${doneTasks.length}/${tasks.length}` },
    { label: "Left", value: formatDuration(leftMinutes) },
    { label: "Block", value: block },
  ];

  return (
    <section aria-label="Status" className="mt-4 rounded-xl border border-line-subtle">
      <div
        role="img"
        aria-label={`${doneTasks.length} of ${tasks.length} tasks done, ${pct}% of planned time`}
        className="flex h-[2px] gap-[2px] px-3 pt-3 box-content"
      >
        {tasks.map((t) => (
          <span
            key={t.id}
            style={{ flexGrow: weight(t) }}
            className={`basis-0 ${t.status === "done" ? "bg-fg" : t.status === "active" ? "bg-fg-2" : "bg-line"}`}
          />
        ))}
      </div>
      <dl className="grid grid-cols-2 sm:grid-cols-4">
        {metrics.map((m, i) => (
          <div
            key={m.label}
            className={`px-3 pt-2.5 pb-3 ${i % 2 === 1 ? "border-l border-line-subtle" : ""} ${
              i === 2 ? "border-t border-line-subtle sm:border-t-0 sm:border-l" : ""
            } ${i === 3 ? "border-t border-line-subtle sm:border-t-0" : ""}`}
          >
            <dt className="text-[11px] font-medium tracking-[0.04em] text-fg-3 uppercase">{m.label}</dt>
            <dd className="mt-0.5 truncate font-mono text-[13px] text-fg">{m.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

/* ---------- 2. next module ---------- */

function NextModule({ task, now, onPrimary }: { task: Task; now: Date | null; onPrimary: () => void }) {
  const running = task.status === "active" && task.startedAt !== null;
  const nowMs = now?.getTime() ?? Date.now();

  let timeWindow: string;
  if (running) {
    const start = new Date(task.startedAt!);
    const end = new Date(task.startedAt! + (task.minutes ?? 0) * 60000);
    timeWindow = task.minutes ? `${clock(start)} → ${clock(end)}` : `${clock(start)} →`;
  } else if (task.at) {
    timeWindow = task.minutes ? `${task.at} → ${fromMinutes(toMinutes(task.at) + task.minutes)}` : `${task.at} →`;
  } else {
    timeWindow = "Any time";
  }

  const progress = running && task.minutes ? Math.min(1, (nowMs - task.startedAt!) / (task.minutes * 60000)) : 0;

  return (
    <section aria-label={running ? "In progress" : "Next"} className="relative mt-4 overflow-hidden rounded-xl border border-line bg-surface">
      {/* 1px accent line. While a task runs it fills with elapsed time. */}
      <div className="absolute inset-x-0 top-0 h-px bg-line" aria-hidden="true">
        <div className="h-full bg-fg" style={{ width: running ? `${progress * 100}%` : "100%" }} />
      </div>

      <div className="flex items-center gap-2 px-4 pt-4 text-[11px] font-medium tracking-[0.04em] uppercase">
        {running && <span className="h-1.5 w-1.5 rounded-full bg-progress" aria-hidden="true" />}
        <span className="text-fg-2">{running ? "In progress" : "Next"}</span>
        {task.context && (
          <span className="rounded-full border border-line px-2 py-px font-mono text-[11px] tracking-normal text-fg-2 normal-case">
            {task.context}
          </span>
        )}
        {running && <span className="ml-auto font-mono text-[12px] tracking-normal text-fg">{elapsed(nowMs - task.startedAt!)}</span>}
      </div>

      <div className="flex items-end gap-4 px-4 pt-2 pb-4">
        <div className="min-w-0 flex-1">
          <p className="truncate text-[20px] leading-7 font-medium tracking-[-0.02em]">{task.title}</p>
          <div className="mt-2 flex items-center font-mono text-[12px] text-fg-2">
            <span>{timeWindow}</span>
            {task.minutes !== null && (
              <>
                <span className="mx-3 h-3 w-px bg-line" aria-hidden="true" />
                <span>{formatDuration(task.minutes)}</span>
              </>
            )}
          </div>
        </div>
        <button
          type="button"
          onClick={onPrimary}
          className="flex h-9 shrink-0 items-center gap-2 rounded-full bg-accent pr-2 pl-4 text-[13px] font-medium text-on-accent transition-opacity hover:opacity-90"
        >
          {running ? "Complete" : "Start"}
          <kbd className="rounded-[4px] border border-on-accent/25 px-1 font-mono text-[11px] leading-4 text-on-accent/70">S</kbd>
        </button>
      </div>
    </section>
  );
}

/* ---------- 3. task rows ---------- */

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

  return (
    <li className="group relative flex min-h-12 items-center gap-3 border-b border-line-subtle px-2 py-2 transition-colors hover:bg-hover">
      <button
        type="button"
        role="checkbox"
        aria-checked={done}
        aria-label={`${task.title}: mark ${done ? "not done" : "done"}`}
        onClick={onToggle}
        className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border transition-colors ${
          done ? "border-accent bg-accent text-on-accent" : "border-line-strong hover:border-fg-2"
        }`}
      >
        {done && <CheckIcon />}
      </button>

      <div className="min-w-0 flex-1">
        <p className={`flex items-center gap-2 text-[15px] leading-snug ${done ? "text-fg-2" : "text-fg"}`}>
          {running && <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-progress" aria-label="In progress" />}
          {done && <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-done" aria-label="Done" />}
          <span className="truncate">{task.title}</span>
        </p>
        {task.context && <p className="mt-0.5 font-mono text-[11px] text-fg-3 sm:hidden">{task.context}</p>}
      </div>

      <span className="hidden w-[84px] truncate font-mono text-[11px] text-fg-3 sm:block">{task.context ?? "—"}</span>
      <span className="w-11 text-right font-mono text-[12px] text-fg-2">{task.at ?? "—"}</span>
      <span className="w-10 text-right font-mono text-[12px] text-fg-2">
        {task.minutes !== null ? formatDuration(task.minutes) : "—"}
      </span>

      {/* Quick actions: shown on hover or keyboard focus; always shown on touch screens. */}
      <div
        className={`flex w-6 justify-end gap-1 transition-opacity [@media(hover:hover)]:w-[52px] ${
          menuOpen
            ? ""
            : "[@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:opacity-100 [@media(hover:hover)]:focus-within:opacity-100"
        }`}
        data-menu
      >
        <span className="hidden [@media(hover:hover)]:flex">
          <IconButton label={`Start ${task.title}`} onClick={onStart} disabled={done || running}>
            <PlayIcon />
          </IconButton>
        </span>
        <IconButton label={`Options for ${task.title}`} onClick={onMenu} expanded={menuOpen}>
          <DotsIcon />
        </IconButton>
        {menuOpen && (
          <div role="menu" className="absolute top-[calc(100%-4px)] right-2 z-10 w-40 rounded-lg border border-line bg-surface p-1 text-[13px]">
            {!done && !running && <MenuItem onClick={onStart}>Start</MenuItem>}
            <MenuItem onClick={onToggle}>{done ? "Mark not done" : "Mark done"}</MenuItem>
            <MenuItem onClick={onDelete}>Delete</MenuItem>
          </div>
        )}
      </div>
    </li>
  );
}

/* ---------- small parts ---------- */

function IconButton({
  label,
  onClick,
  disabled,
  expanded,
  children,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  expanded?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-expanded={expanded}
      aria-haspopup={expanded === undefined ? undefined : "menu"}
      onClick={onClick}
      disabled={disabled}
      className="flex h-6 w-6 items-center justify-center rounded-md border border-transparent text-fg-2 transition-colors hover:border-line hover:bg-canvas hover:text-fg disabled:pointer-events-none disabled:opacity-30"
    >
      {children}
    </button>
  );
}

function MenuItem({ onClick, children }: { onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" role="menuitem" onClick={onClick} className="block w-full rounded-md px-2 py-1.5 text-left text-fg hover:bg-hover">
      {children}
    </button>
  );
}

function Chip({ children }: { children: React.ReactNode }) {
  return (
    <span className="shrink-0 rounded-full border border-line bg-surface px-2 font-mono text-[11px] leading-5 text-fg">{children}</span>
  );
}

function Kbd({ children }: { children: React.ReactNode }) {
  return <kbd className="rounded-[4px] border border-line px-1 font-mono text-[11px] leading-4 text-fg-3">{children}</kbd>;
}

const icon = { fill: "none", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round" } as const;

function CheckIcon() {
  return (
    <svg width="10" height="10" viewBox="0 0 12 12" aria-hidden="true">
      <path d="M2.5 6.2 4.8 8.5 9.5 3.5" strokeWidth="1.6" {...icon} />
    </svg>
  );
}
function PlayIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
      <path d="M3.5 2.5v7l6-3.5z" strokeWidth="1.2" {...icon} />
    </svg>
  );
}
function DotsIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor" aria-hidden="true">
      <circle cx="2.5" cy="6" r="1" />
      <circle cx="6" cy="6" r="1" />
      <circle cx="9.5" cy="6" r="1" />
    </svg>
  );
}
function PlusIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" className="shrink-0 text-fg-3" aria-hidden="true">
      <path d="M12 5v14M5 12h14" strokeWidth="1.8" {...icon} />
    </svg>
  );
}
function SunIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="4" strokeWidth="1.5" {...icon} />
      <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" strokeWidth="1.5" {...icon} />
    </svg>
  );
}
function MoonIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5Z" strokeWidth="1.5" {...icon} />
    </svg>
  );
}
