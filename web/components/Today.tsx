"use client";

import { useEffect, useRef, useState } from "react";

type Status = "todo" | "active" | "done";

type Task = {
  id: number;
  title: string;
  minutes: number | null;
  at: string | null; // "HH:MM"
  status: Status;
};

const START: Task[] = [
  { id: 1, title: "Gym", minutes: 60, at: "07:30", status: "done" },
  { id: 2, title: "Study chapter 3 · School", minutes: 25, at: "16:00", status: "todo" },
  { id: 3, title: "Reply to the client", minutes: 15, at: null, status: "todo" },
  { id: 4, title: "Read 2 pages", minutes: 10, at: "21:00", status: "todo" },
];

function formatDuration(total: number) {
  const h = Math.floor(total / 60);
  const m = total % 60;
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
}

// "Read 10m" -> title "Read", 10 minutes. "Call bank 1h" -> 60.
function parseTask(raw: string): Pick<Task, "title" | "minutes"> {
  const match = raw.match(/^(.*?)\s+(\d+)\s*(m|min|h)$/i);
  if (!match) return { title: raw, minutes: null };
  const n = Number(match[2]);
  return { title: match[1], minutes: match[3].toLowerCase() === "h" ? n * 60 : n };
}

const dateFormat = new Intl.DateTimeFormat("en-US", {
  weekday: "short",
  month: "short",
  day: "numeric",
});

export default function Today() {
  const [tasks, setTasks] = useState<Task[]>(START);
  const [draft, setDraft] = useState("");
  const [now, setNow] = useState<Date | null>(null);
  const [theme, setTheme] = useState<"light" | "dark">("dark");
  const inputRef = useRef<HTMLInputElement>(null);

  // Date and theme are read on the client only, so server and client agree.
  useEffect(() => {
    setNow(new Date());
    setTheme(document.documentElement.classList.contains("dark") ? "dark" : "light");
  }, []);

  // "N" focuses the add field, unless the user is already typing somewhere.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const el = e.target as HTMLElement;
      if (el.closest("input, textarea, [contenteditable]")) return;
      if (e.key.toLowerCase() === "n" && !e.metaKey && !e.ctrlKey && !e.altKey) {
        e.preventDefault();
        inputRef.current?.focus();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  function toggleTheme() {
    const next = theme === "dark" ? "light" : "dark";
    document.documentElement.classList.toggle("dark", next === "dark");
    try {
      localStorage.setItem("theme", next);
    } catch {}
    setTheme(next);
  }

  function setStatus(id: number, status: Status) {
    setTasks((all) => all.map((t) => (t.id === id ? { ...t, status } : t)));
  }

  function addTask(e: React.FormEvent) {
    e.preventDefault();
    const raw = draft.trim();
    if (!raw) return;
    setTasks((all) => [...all, { id: Date.now(), at: null, status: "todo", ...parseTask(raw) }]);
    setDraft("");
  }

  const open = tasks.filter((t) => t.status !== "done");
  const remainingMinutes = open.reduce((sum, t) => sum + (t.minutes ?? 0), 0);
  const next = open.find((t) => t.status === "active") ?? open[0];

  return (
    <div className="min-h-dvh bg-canvas text-fg">
      <header className="h-12 border-b border-line-subtle">
        <nav className="mx-auto flex h-full max-w-[680px] items-center gap-6 px-4" aria-label="Main">
          <span className="text-[13px] font-semibold tracking-[0.04em] uppercase">Lysen</span>
          <div className="flex items-center gap-1 text-[13px]">
            <a
              href="/"
              aria-current="page"
              className="rounded-lg border border-line bg-surface px-2.5 py-1 text-fg"
            >
              Today
            </a>
            {["Focus", "Log"].map((label) => (
              <span
                key={label}
                aria-disabled="true"
                title="Not built yet"
                className="px-2.5 py-1 text-fg-3"
              >
                {label}
              </span>
            ))}
          </div>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            className="ml-auto flex h-8 w-8 items-center justify-center rounded-lg border border-line text-fg-2 hover:bg-hover hover:text-fg focus-visible:border-line-strong focus-visible:outline-none"
          >
            {theme === "dark" ? <SunIcon /> : <MoonIcon />}
          </button>
        </nav>
      </header>

      <main className="mx-auto max-w-[680px] px-4 pt-10 pb-16">
        <div className="flex items-baseline justify-between gap-4">
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <h1 className="text-[28px] leading-tight font-medium tracking-[-0.03em]">
              {now ? <time dateTime={now.toISOString().slice(0, 10)}>{dateFormat.format(now)}</time> : "Today"}
            </h1>
            <p className="font-mono text-[13px] text-fg-2">
              {open.length} remaining · {formatDuration(remainingMinutes)}
            </p>
          </div>
          <p className="hidden shrink-0 text-[12px] text-fg-3 sm:block">
            <Kbd>N</Kbd> to add
          </p>
        </div>

        {next ? (
          <section
            aria-label="Next"
            className="mt-8 flex items-center gap-4 rounded-xl border border-line bg-surface p-4"
          >
            <div className="min-w-0 flex-1">
              <p className="flex items-center gap-2 text-[11px] font-medium tracking-[0.04em] text-fg-2 uppercase">
                {next.status === "active" && (
                  <span className="h-1.5 w-1.5 rounded-full bg-progress" aria-hidden="true" />
                )}
                {next.status === "active" ? "In progress" : "Next"}
              </p>
              <p className="mt-1 truncate text-[17px] font-medium tracking-[-0.01em]">{next.title}</p>
              {next.minutes !== null && (
                <p className="mt-0.5 font-mono text-[12px] text-fg-2">{formatDuration(next.minutes)}</p>
              )}
            </div>
            {next.status === "active" ? (
              <button
                type="button"
                onClick={() => setStatus(next.id, "done")}
                className="h-9 shrink-0 rounded-full bg-accent px-4 text-[13px] font-medium text-on-accent hover:opacity-90"
              >
                Complete
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setStatus(next.id, "active")}
                className="h-9 shrink-0 rounded-full bg-accent px-4 text-[13px] font-medium text-on-accent hover:opacity-90"
              >
                Start
              </button>
            )}
          </section>
        ) : null}

        <section aria-labelledby="tasks-label" className="mt-10">
          <h2 id="tasks-label" className="pb-2 text-[11px] font-medium tracking-[0.04em] text-fg-2 uppercase">
            Tasks
          </h2>
          {tasks.length === 0 ? (
            <p className="border-t border-line-subtle py-6 text-[14px] text-fg-2">No tasks scheduled</p>
          ) : (
            <ul className="border-t border-line-subtle">
              {tasks.map((t) => (
                <TaskRow
                  key={t.id}
                  task={t}
                  onToggle={() => setStatus(t.id, t.status === "done" ? "todo" : "done")}
                />
              ))}
            </ul>
          )}

          <form onSubmit={addTask} className="mt-4">
            <label className="flex h-10 items-center gap-2 rounded-lg border border-line px-3 focus-within:border-line-strong">
              <span className="text-fg-3" aria-hidden="true">
                +
              </span>
              <span className="sr-only">Add task</span>
              <input
                ref={inputRef}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="Add task…"
                className="min-w-0 flex-1 bg-transparent text-[14px] text-fg outline-none placeholder:text-fg-3"
              />
              <Kbd>Enter</Kbd>
            </label>
            <p className="mt-2 text-[12px] text-fg-3">
              End with a duration to set it, e.g. <span className="font-mono">Read 10m</span>
            </p>
          </form>
        </section>
      </main>
    </div>
  );
}

function TaskRow({ task, onToggle }: { task: Task; onToggle: () => void }) {
  const done = task.status === "done";
  // Status words are uppercase; times and durations keep their case ("15m", not "15M").
  const meta = done
    ? "DONE"
    : task.status === "active"
      ? "ACTIVE"
      : (task.at ?? (task.minutes !== null ? formatDuration(task.minutes) : ""));

  return (
    <li className="flex items-center gap-3 border-b border-line-subtle px-1 py-3 hover:bg-hover">
      <button
        type="button"
        role="checkbox"
        aria-checked={done}
        aria-label={`${task.title}: mark ${done ? "not done" : "done"}`}
        onClick={onToggle}
        className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-strong ${
          done ? "border-accent bg-accent text-on-accent" : "border-line-strong"
        }`}
      >
        {done && (
          <svg width="10" height="10" viewBox="0 0 12 12" aria-hidden="true">
            <path d="M2.5 6.2 4.8 8.5 9.5 3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
      </button>
      <span className={`min-w-0 flex-1 truncate text-[15px] leading-snug ${done ? "text-fg-2" : "text-fg"}`}>
        {task.title}
      </span>
      <span className="flex shrink-0 items-center gap-2 font-mono text-[12px] text-fg-2">
        {task.status === "active" && <span className="h-1.5 w-1.5 rounded-full bg-progress" aria-hidden="true" />}
        {done && <span className="h-1.5 w-1.5 rounded-full bg-done" aria-hidden="true" />}
        {meta}
      </span>
    </li>
  );
}

function Kbd({ children }: { children: React.ReactNode }) {
  return (
    <kbd className="rounded-[4px] border border-line px-1 font-mono text-[11px] text-fg-3">{children}</kbd>
  );
}

function SunIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5Z" />
    </svg>
  );
}
