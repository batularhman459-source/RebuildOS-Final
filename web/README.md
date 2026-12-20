# Lysen web: Today screen

Next.js + Tailwind CSS build of the Today screen from `../DESIGN.md`. Separate from the older Vite app in the repo root.

```bash
npm install
npm run dev
```

Then open http://localhost:3000. The theme toggle is at the top right; the choice is saved in `localStorage`. Press `N` to jump to the add field, and end a task with a duration (`Read 10m`, `Call bank 1h`) to set it.

Tasks live in memory only for now: a reload resets them.
