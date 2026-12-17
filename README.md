# Mr. Howard's PE Hub

A local-first physical education teacher toolbox built with React + Vite.

## Current build
This first working version includes:
- Responsive dashboard and navigation
- Countdown timer and stopwatch
- Timer presets and custom saved presets
- Black display with configurable warning flash
- End-of-timer sound cues generated locally
- Scoreboard for 2–6 teams
- Editable team names, colors, and scores
- Fullscreen display mode
- IndexedDB persistence for settings and team scores
- Basic PWA manifest and service-worker caching scaffold

Other navigation sections are placeholders and will be implemented in later build stages.

## Run locally

Install Node.js (LTS), then in this folder run:

```bash
npm install
npm run dev
```

Open the local URL printed by Vite.

## Build for hosting

```bash
npm run build
```

The production site is created in `dist/`.

## GitHub Pages

1. Create a GitHub repository named `mr-howard-pe-hub`.
2. Upload the project files (not the `node_modules` folder).
3. In repository Settings → Pages, choose GitHub Actions or configure a static deployment workflow.
4. Build the project with `npm run build` and publish the `dist` folder.

For a simple GitHub Pages deployment, a GitHub Actions workflow can be added in a later setup step.

## Data and privacy notes

- App data is stored locally in the browser using IndexedDB (with localStorage fallback for settings if IndexedDB is unavailable).
- Data does not automatically sync between devices.
- Browser-local storage is not automatically encrypted. A future teacher PIN is an interface lock, not strong encryption.
- Export/restore and full roster functionality are planned for later stages.
- Do not enter sensitive student information until the privacy, backup, and access-control features have been completed and reviewed.

## Development roadmap

1. Foundation + Timer & Scoreboard (current)
2. Teacher Toolbox + roster management
3. Team Creator + name picker
4. Tournament Builder
5. Randomizer, Canva Slides, Soundboard
6. Backup/restore, accessibility, offline testing, and polish
