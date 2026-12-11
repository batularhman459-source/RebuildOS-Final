# PLAN.md — the restart

_Status: **approved (10 Dec 2026).** We are in Phase 1: Design._
_Last updated: 10 Dec 2026._

This file is the one place where we write down **what we're building, why, and in what order.** If a decision changes, we change it here first, then in the app. The old docs (`docs/product-brief.md`, `DESIGN.md`, `docs/architecture.md`) describe the old app and are now **reference only**.

---

## 1. Why this app exists

> **Small effort feels like nothing, so people do all or nothing.**
> RebuildOS makes small effort visible and makes it count — so 15 minutes on a bad day feels like keeping the flame going, not like failing.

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
| Platform | Web app installed to the home screen (PWA). No App Store yet. |
| Devices | **iPhone first** (Safari). Must also work on iPad, Mac and PC browsers. |
| Accounts / server | **None.** All data stays on the device. Server ideas come later. |
| Who | A few friends first, then up to ~100 people. You'll make videos about it. |
| Language | English only. |
| Success | It doesn't crash, people find it useful, they come back day after day, it helps them with their goals. |
| Install | Ask people to add it to the home screen (that protects their data), but never block them. |
| Data safety | Backup to a file and restore from a file, in Settings. A gentle weekly backup reminder. |
| Feedback | A Discord server for testers (you set it up later). |
| Counting usage | **Friends phase:** nothing is tracked; just ask people. **Before the 100-person beta:** decide on a tiny anonymous counter ("a phone opened the app today", nothing else). |
| Name | **Lysen** (chosen 11 Dec 2026). You checked it: no app or software trademark uses it. "Lys" means light in Norwegian and Danish. Still to check: a free domain. The code keeps "rebuildos" in places until we rename in Phase 2. |
| Look | Light and dark, following the phone's setting. It should feel **sharp, premium and satisfying**, mostly black and white, with **one thing that stands out**. From **Lazy Weather**: simple, with its own stylised type and voice (standing out matters). From **Nothing X**: the precise "device" feel, like a native Apple-made app. From **Apple's product pages** (your favourite): big type and scroll animation. |
| Design rules | We follow the **Apple design skill** (`.claude/skills/apple-design/`): instant feedback, springs, gestures you can interrupt, careful type. |
| Old code | Stays on the branch for reference. Nothing from it is reused automatically. |

### The product
| Topic | Decision |
|---|---|
| Goals | Each goal tracks **time spent** and **tasks done** automatically, with no setup. **Optionally, one number** you update yourself (grade average, weight, km, clients, €…). |
| Tasks | Things you do **once**. Can be linked to a goal (encouraged) or left loose. Can have a day, a time and an estimated length. Can optionally have a **smaller version** ("Study chapter 3" → "Read 2 pages"). |
| Habits | Things that **repeat** ("3–4× a week", "every day", "every Monday"). This also covers what we called recurring tasks — one concept, one name. Can be linked to a goal. Examples: gym, skincare, 15 min on school, planning. |
| Timer | Start it when you work, stop it whenever. Counts up. Every minute counts towards the task's goal. |
| Check-in | First open of the day: **"How do you feel?"** with 3 options. You can change it later in the day. |
| How much | Your feeling sets **how much** the day holds: **Good** → your full plan · **Okay** → a lighter version (smaller versions where they exist) · **Bad** → your minimum list. |
| Who picks the order | A switch on Today: **Guided** (the app shows "do this next") or **My list** (you work down your list in your own order). |
| Minimum list | A list you set up once and can edit. By default it's filled with your habits and smaller versions of existing tasks. |
| Guided "next" rules | In order: 1) a task for today with a time, 2) other tasks for today, 3) a habit due today, 4) the next task of the goal you've spent the least time on this week. "Something else" is always one tap away. |
| Planning | Free and fast: today, any day ahead, or a whole week, done the evening before, in the morning or on Sunday. |
| Adding | One text box plus tap-chips underneath (Today / Tomorrow / pick a date · goal · how long). Shorthand typing like `#school` maybe later. |
| Motivation | **No streaks, no counters that reset.** A brand symbol that shows hope and progress — emotional, not a number. **It only ever grows or brightens; it never shrinks, dies or resets.** Designed in phase 1. |
| Journal | **In the beta.** What exactly it holds (one page a day? prompts? linked to the check-in?) is decided when we get to it. |
| Coming back | After a break of any length: no guilt, "everything's fine", and a few easy tasks to restart. You pick them, or the app suggests them. |

### Never
- No streaks, and nothing that "breaks" when you skip days.
- No red, no "overdue", no "you missed X", no counting what you didn't do.
- Nothing you earned ever goes down or gets reset.
- No numbers on screen that aren't defined in the Glossary and checked by tests.
- No decoration without a job.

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
| **A day you showed up** | Any day with at least one of: a timed minute, a task done, a habit ticked. Small effort counts. _(proposal)_ |

---

## 5. Screens (first list)

1. **First-time setup:** your name, goals, a few habits, your minimum list. Under 2 minutes.
2. **Check-in:** "How do you feel?", full screen.
3. **Today:** the glance screen. What's next, today's tasks and habits, start the timer.
4. **Timer:** full screen while you work.
5. **Plan:** today, the next days and the week. Move things between days.
6. **Goals:** your goals, plus a page per goal.
7. **Progress:** this week and all time. Time per goal, days you showed up, the symbol.
8. **Journal.**
9. **Welcome back:** after a break.
10. **Settings:** light/dark, backup and restore, add to home screen, feedback.

Navigation (tabs or not, which ones) is decided in the design phase. My starting suggestion: **Today · Plan · Progress**, with the rest one tap away.

---

## 6. Phases and to-do list

Tick boxes as we go. A phase starts only when the one before it is done.

### Phase 0: Plan
- [x] Interview: why, who, recovery, days, goals, screens, beta
- [x] Write `PLAN.md`
- [x] **You approve this plan**

### Phase 1: Design (no app code)
- [x] Study the three references together (Lazy Weather, Nothing X, Apple product pages): what exactly we take from each
- [x] Install the Apple design skill in the project
- [x] Pick a new name: **Lysen**
- [ ] Check a domain for Lysen is free
- [ ] Moodboard: pick a direction for the look (`design/moodboard/`: round 1 had three directions, too busy; round 2 "Warm light": good direction, but no time number first and no orange on black; round 3 "Your light": felt generic)
- [ ] Interactive prototype: **Daylight + Instrument** (`design/prototypes/daylight-instrument/`): a wall lit like a room by a window that changes with the time of day and grows with your effort, plus tactile controls inspired by a keyboard click, the iPhone alarm wheel and a PC power button. Free fonts (Geist). Your verdict: not an app, but keep the sky that follows the time of day.
- [ ] Apple-style app prototype (`design/prototypes/apple-today/`): the Today screen in Apple's design language, built with the Apple design skill: system font, large title, inset cards, floating glass tab bar, spring sheets (check-in, add task), focus that grows out of the Up next card, sky by time of day.
- [ ] getdesign.md: connect it as a claude.ai connector, then pick a DESIGN.md to combine with the Apple design skill
- [ ] Design the symbol (hope and progress, only grows)
- [ ] Write the design rules (`DESIGN.md`, new): type, colours for light and dark, spacing, motion, sounds
- [ ] Decide navigation
- [ ] Mockups of every screen in light and dark, one at a time, each approved by you
- [ ] Confirm the Glossary

### Phase 2: Foundation
- [ ] Decide what happens to the old code (my suggestion: move it into a `legacy/` folder so it's kept but out of the way)
- [ ] Choose the tech, explained in plain words (my starting suggestion: the same well-known tools as before — React, Vite, TypeScript, IndexedDB on the device — but fresh code)
- [ ] An empty app that installs to the iPhone home screen, works offline, and follows light/dark
- [ ] Put it online on a free address so you can open it on your phone
- [ ] Automatic checks (tests) that run before every update

### Phase 3: Build, one feature at a time
Each item goes through the full loop in section 2.
- [ ] 1. **Goals:** create, edit, list, goal page
- [ ] 2. **Tasks and fast adding:** text box plus chips, link to a goal, day, time, length, smaller version
- [ ] 3. **Today (My list):** see today's tasks, tick them off
- [ ] 4. **Timer:** start, stop, time adds up per goal
- [ ] 5. **Habits:** create, weekly target, tick on Today
- [ ] 6. **Plan:** days ahead and the week, move things between days
- [ ] 7. **Check-in and the three kinds of day:** good / okay / bad, the minimum list, smaller versions
- [ ] 8. **Guided mode:** "do this next" with the rules in section 3
- [ ] 9. **Progress:** time per goal, tasks done, your number, days you showed up, the symbol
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
- [ ] Domain for the new name
- [ ] Polish for videos
- [ ] Open the doors

---

## 7. Open questions (we'll answer them when we get there)

- Navigation: which tabs?
- The symbol: what is it?
- Journal: what's on a page?
- Does "Okay" mean smaller versions only, or also fewer tasks?
- What exactly counts as "a day you showed up"? (proposal in the Glossary)
- Light/dark design details for each screen.
- Anonymous counter before the 100-person beta: yes or no?
