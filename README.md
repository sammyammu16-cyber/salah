# SalahFlow

A hands-free, step-by-step Salah guide. This is the project foundation:
navigation, page shells, and placeholder UI only. Microphone/snap
detection and real prayer content are not implemented yet.

## Run locally

```bash
npm install
npm run dev
```

Then open the printed local URL (usually http://localhost:5173).

## Structure

```
src/
  components/   Reusable UI (Button, NavBar, ArchMotif, FieldSelect, ...)
  pages/        Home, Setup, Prayer, Dua, Settings
  data/         Static placeholder option data
  hooks/        useKeyPress (used by Prayer Mode's dummy Space counter)
  utils/        Small helpers (cn)
```

## Routes

| Path        | Page          |
| ----------- | ------------- |
| `/`         | Home          |
| `/setup`    | Prayer Setup  |
| `/prayer`   | Prayer Mode   |
| `/dua`      | Dua Guide     |
| `/settings` | Settings      |
