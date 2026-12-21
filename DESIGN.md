# DESIGN.md — Precision Self-Improvement Web App

## 1. Aesthetic Direction
Build a web application that feels like a **precision instrument**, not a wellness blog.
Reference DNA:
- **Vercel:** Stark contrast, flat surfaces, 1px hairline borders, clean Geist typography.
- **ElevenLabs:** Functional minimalism, crisp state indicators, subtle technical visualizations.
- **Apple Product Pages:** Typography-first hierarchy, purposeful negative space, quiet authority.

**Strict Prohibitions:**
- NO drop shadows (`box-shadow: none` by default).
- NO ambient glows, neon gradients, or glassmorphism (`backdrop-blur`) on cards.
- NO chamfered/cut corners, asymmetric radii, or floating skewed cards.
- NO decorative 3D logos, mascots, flames, or motivational coaching fluff.

---

## 2. Color System (CSS Variables — Dark & Light Mode)
Support both themes seamlessly via CSS variables or Tailwind semantic tokens. Use pure contrast—never muddy grays.

| Token | Light Mode (Paper) | Dark Mode (Obsidian / Default) | Usage |
| :--- | :--- | :--- | :--- |
| `--bg-canvas` | `#FFFFFF` | `#000000` | Main page background |
| `--bg-surface` | `#FAFAFA` | `#0A0A0A` | Elevated containers, panels, modals |
| `--bg-hover` | `#F4F4F5` | `#111111` | Interactive row/button hover state |
| `--border-subtle` | `#EDEDEE` | `rgba(255, 255, 255, 0.07)` | List dividers, table hairlines |
| `--border-default` | `#DFDFE2` | `rgba(255, 255, 255, 0.12)` | Card outlines, inputs, secondary buttons |
| `--border-strong` | `#A1A1AA` | `rgba(255, 255, 255, 0.24)` | Active inputs, focused state |
| `--text-primary` | `#09090B` | `#EDEDED` | Headlines, active tasks, primary data |
| `--text-secondary` | `#52525B` | `#888888` | Labels, descriptions, inactive items |
| `--text-muted` | `#A1A1AA` | `#555555` | Timestamps, keyboard hints, placeholders |
| `--accent-solid` | `#09090B` | `#EDEDED` | Primary CTA fill |
| `--accent-text` | `#FFFFFF` | `#000000` | Text inside primary CTA |

**Semantic Status Dots (Strictly `6px`–`8px` dots or `1px` lines—never large colored backgrounds):**
- Active / Completed: `#10B981`
- Moderate / In Progress: `#F59E0B`
- Blocked / Overdue: `#EF4444`

---

## 3. Typography
Typography is the primary visual hierarchy. If all borders were hidden, the layout must still read clearly.

- **Sans (UI & Display):** `Geist`, `Inter`, or `-apple-system, BlinkMacSystemFont, sans-serif`
- **Mono (Numbers & Data):** `Geist Mono`, `JetBrains Mono`, or monospace fallback

**Scale & Rules:**
- **Page Title:** `24px`–`28px`, `font-medium` (`500`), `tracking-tight` (`-0.03em`).
- **Timer / Hero Metric:** `64px`–`80px`, `font-normal` (`400`), `tracking-tighter` (`-0.04em`), **Mono + `tabular-nums`**.
- **Task / Row Title:** `14px`–`15px`, `font-normal` (`400`), `leading-snug`.
- **Section Label / Metadata:** `11px`–`12px`, `font-medium`, `tracking-wider` (`+0.04em`), uppercase or sentence case, `--text-secondary`.
- **Mandatory:** Every number, duration, timestamp, counter, and timer MUST use `font-variant-numeric: tabular-nums`.

---

## 4. Layout, Grid & Geometry (Web)
- **Container Width:** Max `680px` centered for Today & Focus views; max `900px` centered for Progress/Log view. Plenty of clean horizontal margin on desktop.
- **Spacing Unit:** Strict `4px` / `8px` grid.
- **Top Navigation Bar:** Minimal `48px`–`56px` height, `1px solid var(--border-subtle)` bottom border. Contains only: brand wordmark (left), 3 text links (`Today`, `Focus`, `Log` center/left), Theme Toggle icon button (right).
- **Consistent Border Radius (No Mixing):**
  - Containers / Panels / Modals: `12px` (`rounded-xl`)
  - Inputs / Secondary Buttons / Nav Active Pill: `8px` (`rounded-lg`)
  - Primary Action Pills / Status Dots / Tags: `9999px` (`rounded-full`)

---

## 5. Core Screens Specification

### Screen 1: `Today` (Command Center)
- **Header:** Date (`Sun, Dec 20`) + inline monospace summary (`3 remaining · 1h 45m`). Optional inline keyboard shortcut hint (`N` to add).
- **Next Action Highlight:** One subtle bordered box (`--bg-surface`, `1px solid var(--border-default)`) showing the single current priority task, its duration (`25m`), and a crisp solid `Start` button.
- **Task List:** Flat rows separated ONLY by `1px solid var(--border-subtle)` horizontal borders (no boxes inside boxes). Each row: custom crisp circular checkbox, task title, right-aligned monospace metadata (`15m`, `09:00`, `DONE`).
- **Quick Add:** Inline minimal input at the bottom or top (`+ Add task...` with subtle `Enter` key badge).

### Screen 2: `Focus` (Execution Mode)
- Distraction-free canvas (`--bg-canvas`). Top navigation fades to low opacity (`0.3`–`0.4`) and restores on hover.
- Center stack (vertically centered):
  1. Active task label (`Study chapter 3 · School`, `--text-secondary`).
  2. Massive `tabular-nums` countdown (`18:42`).
  3. Ultra-thin `1px`–`2px` horizontal progress bar (`--border-subtle` track, `--text-primary` fill).
  4. Two minimal controls: `Pause` / `Resume` (secondary outline button) and `Complete` (solid primary button).
- Zero decorative animations, zero 3D icons.

### Screen 3: `Log` (Progress & Check-in)
- **Daily Check-in Bar:** Clean segmented control (`Energy: Low · Moderate · High`) inside a `1px` bordered pill group. Clicking updates state immediately with subtle solid highlight.
- **Key Metrics Row:** 3–4 flat stat blocks divided by `1px` vertical hairlines (not heavy cards): `Focus this week` (`14.5h`), `Current streak` (`12d`), `Completion` (`86%`).
- **Activity Matrix:** Clean monochrome contribution grid (like GitHub/Linear) using opacity steps of `--text-primary` (`0.06`, `0.2`, `0.45`, `0.75`, `1.0`).

---

## 6. Microcopy & Tone
Write like technical documentation or a hardware interface. Dry, concise, respectful.

- **Banned:** *"Good morning."*, *"One thing first."*, *"Your day shapes itself..."*, exclamation marks, emojis, motivational quotes, or fake design-manifesto text.
- **Approved:** `Today`, `3 remaining`, `Start session`, `Pause`, `Complete`, `Energy: Moderate`, `No tasks scheduled`.

---

## 7. Mandatory Pre-Code Check
Before writing or editing UI code, explicitly verify:
1. Are there ANY `shadow-*`, `blur-*`, or gradient backgrounds on UI chrome? Remove them.
2. Do ALL interactive elements and containers use `1px` hairline borders and CSS theme variables (working cleanly in both Light and Dark mode)?
3. Do ALL timers, durations, and counters have `tabular-nums`?
4. Is the copy completely free of wellness/AI clichés?
