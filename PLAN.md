# PLAN.md — Lysen

_Status: **approved on 11 Dec 2026.** We're in phase 1 (design). The design rules are set in `DESIGN.md` (20 Dec 2026), and the Today screen is built as the first web screen in `web/`._
_Last updated: 20 Dec 2026._

This file is the one place where we write down **what we're building, why, and in what order.** If a decision changes, we change it here first, then in the app. The old docs (`docs/product-brief.md`, `docs/architecture.md`) describe the old app and are now **reference only**. The old design system and wireframes were removed on 11 Dec 2026 so the design phase starts clean (they're still in git history).

---

## 1. Why this app exists

> **Small effort feels like nothing, so people do all or nothing.**
> Lysen makes small effort visible and makes it count — so 15 minutes on a bad day feels like keeping the flame going, not like failing.

Every feature must help with this, or it doesn't get built.

**Who it's for:** young people with a few personal goals (school, a side business, health) that nobody else holds them accountable for. They know what they want, struggle to do it consistently, and sometimes fall off for a day or a week.

**The first user is you.** Your three goals right now: better grades at school, the app and website business, and better health and shape.

**What the app does, in four sentences:**
1. Tells me **what to work on** right now, at a glance.
2. Shows **how I'm progressing** towards my goals.
3. Helps me **keep good habits** without streak pressure.
4. Lets the day **flex:** a full day, a lighter day, or the minimum on a bad day — and coming back after a break is easy.

---

## 2. How we work (the main rule)

For **every** feature:

1. **Talk:** I explain what I'd build and why, in plain words.
2. **Agree:** you change it until it's right.
3. **Build:** I build only that feature.
4. **Test:** you try it on your iPhone.
5. **Feedback:** you say what's good and what isn't.
6. **Adjust:** I fix it.
7. **Done:** only when you say it's good, we tick it off and start the next one.

Other rules:
- **One feature at a time.** No "while I'm here" extras.
- **You understand every decision.** If something isn't clear, that's my fault, not yours.
- **Every word and number has one meaning**, written in the Glossary (section 4). If it isn't defined there, it doesn't go on screen.

---

## 3. Decisions so far

### The beta
| Topic | Decision |
|---|---|
| Platform | Web app, built with **Next.js** (in `web/`). Can be added to the home screen later (PWA). No App Store yet. |
| Devices | **iPhone first** (Safari). Must also work on iPad, Mac and PC browsers. |
| Accounts / server | **None.** All data stays on the device. Server ideas come later. |
| Who | A few friends first, then up to ~100 people. You'll make videos about it. |
| Language | English only. |
| Success | It doesn't crash, people find it useful, they come back day after day, it helps them with their goals. |
| Install | Ask people to add it to the home screen (that protects their data), but never block them. |
| Data safety | Backup to a file and restore from a file, in Settings. A gentle weekly backup reminder. |
| Feedback | A Discord server for testers (you set it up later). |
| Counting usage | **Friends phase:** nothing is tracked; just ask people. **Before the 100-person beta:** decide on a tiny anonymous counter ("a phone opened the app today", nothing else). |
| Name | **Lysen.** (Old working name: RebuildOS.) `lysen.com` is taken; `lysen.app` looked free in a DNS check on 11 Dec 2026, to be confirmed with a registrar. |
| Look | **A precision instrument, not a wellness app** (20 Dec 2026). The rules are in `DESIGN.md`: flat surfaces, 1px hairline borders, Geist and Geist Mono, every number tabular, no shadows, glow, glass, gradients or cut corners. References: Vercel, ElevenLabs, Apple product pages. **Dark (Obsidian) by default**, with a light (Paper) toggle that is remembered. `docs/design-references/apple.md` stays as background reading. The canvas explorations from 11–13 Dec (glow, shards, glass, prism light) are dropped. |
| Old code | Stays on the branch for reference. Nothing from it is reused automatically. |

### The product
| Topic | Decision |
|---|---|
| Goals | Each goal tracks **time spent** and **tasks done** automatically, with no setup. **Optionally, one number** you update yourself (grade average, weight, km, clients, €…). |
| Tasks | Things you do **once**. Can be linked to a goal (encouraged) or left loose. Can have a day, a time and an estimated length. Can optionally have a **smaller version** ("Study chapter 3" → "Read 2 pages"). |
| Habits | Things that **repeat** ("3–4× a week", "every day", "every Monday"). This also covers what we called recurring tasks — one concept, one name. Can be linked to a goal. Examples: gym, skincare, 15 min on school, planning. |
| Timer | Start it when you work, stop it whenever. Counts up. Every minute counts towards the task's goal. |
| Check-in | First open of the day: **"How do you feel?"** with 3 options. You can change it later in the day. It lives on the **Log** screen as a segmented control (see `DESIGN.md`, screen 3); the exact wording is an open question (section 7). |
| How much | Your feeling sets **how much** the day holds: **Good** → your full plan · **Okay** → a lighter version (smaller versions where they exist) · **Bad** → your minimum list. |
| Who picks the order | A switch on Today: **Guided** (the app shows "do this next") or **My list** (you work down your list in your own order). |
| Minimum list | A list you set up once and can edit. By default it's filled with your habits and smaller versions of existing tasks. |
| Guided "next" rules | In order: 1) a task for today with a time, 2) other tasks for today, 3) a habit due today, 4) the next task of the goal you've spent the least time on this week. "Something else" is always one tap away. |
| Planning | Free and fast: today, any day ahead, or a whole week, done the evening before, in the morning or on Sunday. |
| Adding | One text box plus tap-chips underneath (Today / Tomorrow / pick a date · goal · how long). Shorthand typing like `#school` maybe later. |
| Motivation | **No streaks, no counters that reset.** Progress is shown flat, as on Log in `DESIGN.md`: time per goal, tasks done, and a monochrome grid of the days you showed up. **A filled day never empties again.** The Lysen L stays as the **flat, solid** app icon and brand mark (chosen 13 Dec 2026). The shaded L that "fills with light" is dropped (20 Dec 2026), because `DESIGN.md` bans decorative 3D logos and glow. |
| Journal | **In the beta.** What exactly it holds (one page a day? prompts? linked to the check-in?) is decided when we get to it. |
| Coming back | After a break of any length: no guilt, "everything's fine", and a few easy tasks to restart. You pick them, or the app suggests them. |

### Never
- No streaks, and nothing that "breaks" when you skip days.
- No red, no "overdue", no "you missed X", no counting what you didn't do.
- Nothing you earned ever goes down or gets reset.
- No numbers on screen that aren't defined in the Glossary and checked by tests.
- No decoration without a job.

**Where `DESIGN.md` says otherwise, these rules win.** So: no red "Blocked / Overdue" dot (only the green done and amber in-progress dots are used), and no "Current streak" number on Log (a never-resetting count, such as days you showed up, goes in its place).

---

## 4. Glossary

One word, one meaning. These are **proposals**; we confirm each one when we build the feature that uses it.

| Word | Meaning |
|---|---|
| **Day** | Runs from 04:00 to 04:00, so working at 1 am still counts for the day before. _(proposal)_ |
| **Goal** | Something you're working towards over weeks or months. Has time spent, tasks done and an optional number. |
| **Task** | Something you do once. |
| **Smaller version** | An optional easier form of a task, used on okay and bad days. |
| **Habit** | Something that repeats, with a target like "3× a week". |
| **Minimum list** | Your short list for bad days. |
| **Check-in** | Choosing how you feel today: good, okay or bad. |
| **Time spent** | Minutes from the timer, added to the task's goal. |
| **Focus** | The full-screen timer while you work on one task. |
| **Log** | The screen for the check-in and your progress. |
| **Done (%)** | On Today: planned minutes of finished tasks ÷ planned minutes of all today's tasks. A task with no length counts as 15 min. _(proposal)_ |
| **Tasks (1/5)** | On Today: tasks finished ÷ tasks for today. _(proposal)_ |
| **Left** | On Today: total planned length of the tasks not done yet. _(proposal)_ |
| **Block** | On Today: the time window you're in now (the running task, or a planned task's start to end), or "Free → 16:00" until the next one. _(proposal)_ |
| **Context** | A short tag on a task (School, Client, Health, Personal), typed as `#school`. Until Goals exist, it stands in for the goal. _(proposal)_ |
| **A day you showed up** | Any day with at least one of: a timed minute, a task done, a habit ticked. Small effort counts. _(proposal)_ |

---

## 5. Screens (first list)

1. **First-time setup:** your name, goals, a few habits, your minimum list. Under 2 minutes.
2. **Check-in:** "How do you feel?", full screen.
3. **Today:** the glance screen. What's next, today's tasks and habits, start the timer. **First version built** in `web/` (20 Dec 2026).
4. **Focus:** the timer, full screen while you work.
5. **Plan:** today, the next days and the week. Move things between days.
6. **Goals:** your goals, plus a page per goal.
7. **Log:** the check-in, plus this week and all time: time per goal, tasks done, days you showed up.
8. **Journal.**
9. **Welcome back:** after a break.
10. **Settings:** light/dark, backup and restore, add to home screen, feedback.

**Navigation (decided 20 Dec 2026, from `DESIGN.md`):** a thin top bar with the LYSEN wordmark, **Today · Focus · Log**, and the light/dark toggle. Plan, Goals, Journal and Settings are reached from there; where exactly is decided when we build them.

---

## 6. Phases and to-do list

Tick boxes as we go. A phase starts only when the one before it is done.

### Phase 0: Plan
- [x] Interview: why, who, recovery, days, goals, screens, beta
- [x] Write `PLAN.md`
- [x] **You approve this plan** (11 Dec 2026)

### Phase 1: Design (no app code)
- [x] Pick the design reference: Apple (`docs/design-references/apple.md`)
- [x] Remove the old design system and wireframes
- [x] ~~Study the Apple reference together~~ (replaced by `DESIGN.md` on 20 Dec 2026)
- [x] Pick a new name: **Lysen**
- [ ] Confirm `lysen.app` is free with a registrar (buy it in phase 5)
- [x] Design the symbol: **the Lysen logo** (chosen 13 Dec 2026). Vector files in `docs/brand/`. The growth from shadow to fully lit is a first draft; we check it when we build Progress.
- [ ] Check the flat logo on your iPhone at real icon size (does the curved tail still read?)
- [ ] Quick search for apps with a similar logo before we lock it in
- [x] Write the design rules (`DESIGN.md`, 20 Dec 2026): type, colours for light and dark, spacing, layout, copy. Motion and sounds still to add.
- [x] Decide navigation: Today · Focus · Log (20 Dec 2026)
- [ ] Every screen in light and dark, one at a time, each approved by you. From now on they're built as real screens in `web/` instead of canvas mockups.
  - [ ] Today: built 20 Dec 2026, waiting for your test on the iPhone
  - [ ] Focus
  - [ ] Log
- [ ] Confirm the Glossary

### Phase 2: Foundation
- [ ] Decide what happens to the old code. The old Vite app is still in the repo root; the new app lives in `web/`. My suggestion: move the old one into a `legacy/` folder.
- [x] Choose the tech (20 Dec 2026): **Next.js, React, TypeScript, Tailwind CSS and the Geist fonts**, in `web/`. Saving data on the device (IndexedDB) is still to do: right now tasks reset on reload.
- [ ] An empty app that installs to the iPhone home screen, works offline, and follows light/dark
- [ ] Put it online on a free address so you can open it on your phone
- [ ] Automatic checks (tests) that run before every update

### Phase 3: Build, one feature at a time
Each item goes through the full loop in section 2.
- [ ] 1. **Goals:** create, edit, list, goal page
- [ ] 2. **Tasks and fast adding:** text box plus chips, link to a goal, day, time, length, smaller version
- [ ] 3. **Today (My list):** see today's tasks, tick them off. The screen exists (phase 1); this step makes it save and use real goals.
- [ ] 4. **Focus (timer):** start, stop, time adds up per goal
- [ ] 5. **Habits:** create, weekly target, tick on Today
- [ ] 6. **Plan:** days ahead and the week, move things between days
- [ ] 7. **Check-in and the three kinds of day:** good / okay / bad, the minimum list, smaller versions
- [ ] 8. **Guided mode:** "do this next" with the rules in section 3
- [ ] 9. **Log:** time per goal, tasks done, your number, the grid of days you showed up
- [ ] 10. **Journal**
- [ ] 11. **Welcome back**
- [ ] 12. **First-time setup** (built last, because it sets up everything above)
- [ ] 13. **Settings:** light/dark, backup and restore, add to home screen, feedback link

### Phase 4: Friends beta
- [ ] You use it daily for a week yourself
- [ ] Test on iPhone, iPad, Mac and PC
- [ ] Data safety check: backup → delete → restore works, and nothing is lost after updates
- [ ] Invite a few friends, open the Discord
- [ ] Fix what they find

### Phase 5: Open beta (up to ~100)
- [ ] Decide on the anonymous counter (yes or no)
- [ ] Domain for the new name (`lysen.app`, if still free)
- [ ] Polish for videos
- [ ] Open the doors

---

## 7. Open questions (we'll answer them when we get there)

- Check-in wording: keep "How do you feel?" with Good / Okay / Bad, or use `DESIGN.md`'s "Energy: Low · Moderate · High"? Both set how much the day holds.
- Where do Plan, Goals, Journal and Settings sit, now that the top bar holds Today · Focus · Log?
- Journal: what's on a page?
- Does "Okay" mean smaller versions only, or also fewer tasks?
- What exactly counts as "a day you showed up"? (proposal in the Glossary)
- Anonymous counter before the 100-person beta: yes or no?
