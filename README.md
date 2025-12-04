## K&Co. Cloud Spend Viewer – Frontend

### What this project does

- **Cloud spend dashboard**: Upload a CSV of cloud spend data and explore it in an interactive table with sorting and filtering.
- **Sample data from backend**: On first load, the app fetches demo spend data from the backend `/api/spend` endpoint and shows it immediately, so the dashboard is useful even before you import any CSV.
- **Dynamic filters**:
  - **Month filter** derived from the `date` column.
  - Column filters (e.g. `cloud_provider`, `team`, `env`, etc.) auto-generated from whatever columns exist in the current dataset.
- **Summary + chart**:
  - Total spend across the filtered data.
  - Spend broken down by provider/group (e.g. `cloud_provider` or `project_id`), rendered as both cards and a horizontal bar chart.
- **Data table**:
  - Sortable by clicking any column header.
  - `cost_usd` is treated as numeric and formatted as dollars.
  - All filters and the month selector apply to this table and the summary at the same time.

### How to run the app

#### 1. Start the backend (sample API)

From the `Backend` folder:

```bash
npm install
npm run dev  # or: npm start
```

This starts an Express server on `http://localhost:4000` exposing:

- `GET /` – simple health check.
- `GET /api/spend` – returns mock cloud spend data used as the frontend’s initial demo dataset.

#### 2. Start the frontend (React + Vite)

From the `Frontend` folder:

```bash
npm install
npm run dev
```

Then open the URL printed by Vite in your terminal (usually `http://localhost:5173`).

The frontend expects the backend at:

- `VITE_SPEND_API_URL` env variable (optional), **or**
- `http://localhost:4000/api/spend` by default.

### Tech stack used

- **Frontend**
  - `React` (hooks, functional components)
  - `Vite` (bundler/dev server)
  - Plain CSS (`App.css`, `index.css`) for layout and styling
  - `papaparse` (CSV parsing in the browser) – used in `App.jsx` to parse uploaded CSV files
- **Backend**
  - `Node.js` + `Express` for a simple JSON API
  - `cors` to allow the frontend to call the backend from `localhost`

### Assumptions made

- **Data shape**
  - Backend and CSV rows always have at least: `date` and `cost_usd`.
  - Other columns such as `cloud_provider`, `account_id`, `service`, `team`, and `env` may or may not exist; the app builds filters dynamically based on whatever columns are present.
- **Date format**
  - `date` is a string parsable by `new Date(...)` (e.g. `YYYY-MM-DD`), so month values can be derived reliably.
- **Cost values**
  - `cost_usd` can be coerced to a number with `parseFloat`; invalid or missing values are treated as `0`.
- **Single API**
  - There is exactly one backend endpoint for sample data (`/api/spend`), and all initial demo data comes from there.

### What’s completed

- **End-to-end flow**:
  - Backend API with realistic mock spend data.
  - Frontend that loads demo data from the backend on startup, then lets the user replace/augment it by uploading CSVs.
- **Filtering & exploration**:
  - Month filter based on the `date` column.
  - Per-column filters generated from the current dataset.
  - Sorting on all visible columns, including numeric sorting for `cost_usd`.
- **Visualisation & UX**:
  - Summary cards (total and by provider/group) that fully respect the current filters.
  - Simple horizontal bar chart of spend by provider/group.
  - Clean, responsive layout for upload area, filters, summary, and table.

### Next steps with more time

- **Richer charts**
  - Add time-series line charts (spend over time by provider/team/env).
  - Introduce a charting library (e.g. Recharts, Chart.js) for more advanced visuals and tooltips.
- **Stronger schema & validation**
  - Formalize the expected CSV/JSON schema and provide clear validation + inline error messages when uploads don’t match.
  - Allow user to map their own column names to the expected fields (date, cost, provider, etc.).
- **Persistence & multi-file support**
  - Persist last-used filters and uploaded datasets in local storage or a database.
  - Support combining multiple CSVs/APIs and tagging datasets by month or project.
- **Production hardening**
  - Add tests (unit + integration) for parsing, filtering, and summary logic.
  - Introduce TypeScript for type safety across frontend and backend.
