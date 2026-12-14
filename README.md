# TaskFlow — Task Management Web App

A clean, professional, frontend-only Task Management web application built for a university practical project. The app lets users manage daily tasks and is prepared for a GitHub Actions CI/CD pipeline (test → build → deploy) that you can implement yourself.

#Team Members:

- Zeyad Ahmed Helal
- Mohamed Wael Mohamed Zaki
- Abderahman Gad
- Amr Ahmed AbdElsatar 

## Features

- Add new tasks
- Display all tasks in a clean dashboard
- Mark tasks as completed or active (toggle)
- Delete tasks
- Filter tasks: **All**, **Active**, **Completed**
- Live stats: total tasks, remaining tasks, completed tasks
- Prevents empty and whitespace-only task submissions
- Friendly empty-state messages (per filter)
- Success/error toast notifications
- Saves tasks in `localStorage` so they persist after refresh
- Responsive layout (desktop, tablet, mobile)
- Real production build with Vite

## Technology Stack

- **JavaScript (Vanilla, ES6+)** — application logic and UI
- **HTML5** — structure
- **CSS3** — styling (custom, no framework)
- **Vite** — dev server and production bundler
- **Vitest** — automated unit tests
- **npm** — dependency management

No React, Vue, Angular, TypeScript, backend, or unnecessary frameworks.

## Project Structure

```text
task-management/
├── public/
│   └── favicon.svg              # Static icon (copied to dist on build)
├── src/
│   ├── css/
│   │   └── style.css            # Application styles
│   ├── js/
│   │   ├── tasks.js             # Pure task logic (add/delete/toggle/filter/count)
│   │   ├── storage.js           # localStorage load/save helpers
│   │   └── app.js               # DOM rendering and event wiring
│   └── main.js                  # App entry point (imports CSS + boots app)
├── tests/
│   ├── tasks.test.js            # Unit tests for task logic
│   └── storage.test.js          # Unit tests for localStorage persistence
├── index.html                   # Main HTML page (Vite entry)
├── package.json                 # Scripts and dependencies
├── vite.config.js               # Vite/Vitest configuration + base-path note
├── .gitignore
└── README.md
```

### Design note (why logic is separated)

`src/js/tasks.js` contains pure functions with no DOM or `localStorage` access. This makes the core behavior easy to test reliably with Vitest. `src/js/storage.js` isolates persistence, and `src/js/app.js` handles DOM rendering/events.

## Prerequisites

- [Node.js](https://nodejs.org/) (LTS recommended, v18+)
- npm (comes with Node.js)

Check your versions:

```bash
node -v
npm -v
```

## Installation

1. Open a terminal in the project folder.
2. Install dependencies:

```bash
npm install
```

## Run the Development Server

Start Vite's dev server with hot reload:

```bash
npm run dev
```

Then open the URL shown in the terminal (usually `http://localhost:5173`).

## Run Tests

Run tests in watch mode (re-runs on file changes):

```bash
npm run test
```

Run the full test suite once and exit (useful for CI):

```bash
npm run test:run
```

`npm run test:run` exits with a non-zero code if any test fails, which makes it suitable for a GitHub Actions test job.

### What the tests cover

- Adding a task
- Rejecting empty tasks
- Rejecting whitespace-only tasks
- Deleting a task
- Marking a task as completed
- Marking a completed task as active
- Filtering active tasks
- Filtering completed tasks
- Counting total tasks
- Counting remaining tasks
- Handling an empty task list
- Saving and retrieving tasks from `localStorage` (with a mocked storage)

## Build for Production

Create an optimized production build:

```bash
npm run build
```

This generates the production files in the `dist/` directory.

## Preview the Production Build

After building, preview the `dist/` output locally:

```bash
npm run preview
```

Open the URL shown in the terminal to confirm the built app works.

## The `dist/` Directory

`dist/` is the **production-ready** output created by `npm run build`. It contains:

- `index.html` — the built HTML entry
- `assets/` — hashed JS/CSS bundles (hashed filenames are good for caching)
- `favicon.svg` (and any other files from `public/`)

You deploy the **contents of `dist/`** to static hosting. You do **not** deploy `src/` or `node_modules/`.

## Manual Deployment

### Option A: GitHub Pages (manual/static)

This project is a static site, so you can deploy the `dist/` folder.

1. **Set the correct base path** for a repository deployment. In `vite.config.js`, the base is read from `BASE_PATH`. For a repo named `task-management`, build with:

   - **PowerShell (Windows):**
     ```powershell
     $env:BASE_PATH="/task-management/"; npm run build
     ```
   - **macOS/Linux (bash):**
     ```bash
     BASE_PATH=/task-management/ npm run build
     ```

2. Deploy the `dist/` folder. Common manual options:
   - Push the contents of `dist/` to a `gh-pages` branch (using a tool like `gh-pages` or manually), and set GitHub Pages to serve from that branch.
   - Or use a GitHub Actions deploy job (recommended; see CI/CD section below).

**Base path rule of thumb:**
- Repository site (`https://<user>.github.io/<repo>/`) → `base` must be `"/<repo>/"`.
- User/org site (`https://<user>.github.io/`) or custom root domain → `base` should be `"/"`.

### Option B: Cloudflare Pages (manual)

1. Build the app (root-domain base is fine):
   ```bash
   npm run build
   ```
2. In the Cloudflare Pages dashboard, create a project and connect your repo (or use Direct Upload).
3. Build settings (when connecting a repo):
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
   - **Node.js version:** set an LTS version (e.g. 18 or 20) via environment variable `NODE_VERSION` if needed.
4. For a Cloudflare Pages default domain (`*.pages.dev`) or a custom root domain, the default base `/` is correct (no `BASE_PATH` needed).

### Base path configuration summary

The base path is configured in `vite.config.js`:

```js
const base = process.env.BASE_PATH || "/";
```

- **GitHub Pages (repo subpath):** set `BASE_PATH="/<repo-name>/"` when building.
- **Root domain (Cloudflare Pages, custom domain, user.github.io):** leave `BASE_PATH` unset (defaults to `/`).

This ensures asset URLs (JS/CSS/favicon) resolve correctly after deployment.

## How This Will Connect to a GitHub Actions CI/CD Pipeline

This project is intentionally prepared for a 3-job pipeline (you will create the workflow yourself). Suggested job structure:

### 1. Test Job
- Check out the code.
- Set up Node.js.
- Install dependencies (`npm ci`).
- Run `npm run test:run`.
- **If tests fail, the pipeline stops.**

### 2. Build Job (runs only after Test succeeds)
- Check out the code and set up Node.js.
- Install dependencies (`npm ci`).
- Run `npm run build` (set `BASE_PATH` if deploying to a GitHub Pages repo subpath).
- Upload the `dist/` folder as a workflow artifact (e.g., `actions/upload-artifact`).

### 3. Deploy Job (runs only after Build succeeds)
- Download the `dist/` artifact (e.g., `actions/download-artifact`).
- Deploy the artifact contents to your hosting provider:
  - **GitHub Pages:** use the official Pages actions (`actions/upload-pages-artifact` + `actions/deploy-pages`) or deploy the artifact to Pages.
  - **Cloudflare Pages:** use Wrangler/Cloudflare Pages action with the downloaded `dist/` directory.

### Why this fits the project

- `npm run test:run` is deterministic and exits with proper codes.
- `npm run build` produces a real static `dist/` folder.
- Vite base path is configurable via `BASE_PATH` for GitHub Pages subpath deployments.
- No workflows, secrets, or deployment credentials are included in this repo.

## Available npm Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the Vite development server |
| `npm run build` | Build the production bundle into `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run test` | Run Vitest in watch mode |
| `npm run test:run` | Run all tests once and exit |

## Notes

- Tasks are stored in the browser's `localStorage` under the key `taskflow.tasks`.
- This is a frontend-only app (no backend/server required).
- The app was manually verified by running the automated test suite and a production build.
