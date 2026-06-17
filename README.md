# Investment Platform

Senior React Engineer preparatory challenge implemented as an Nx monorepo with React, TypeScript, Webpack Module Federation, shared libraries, and a Node/Express API.

## Workspace Layout

```text
apps/
  shell-app       Host application with navigation, routing, layout, auth state, and remote fallbacks
  portfolio-mf    Portfolio micro-frontend exposed as portfolio_mf/App
  market-mf       Market data micro-frontend exposed as market_mf/App
  api-server      Express API with mock investment data
libs/
  ui-components   Table, Button, Loader, ErrorBanner
  shared-types    Holding, MarketQuote, User, preferences, sorting contracts
  shared-utils    API client, useFetch<T>(), formatting helpers
  auth            Context-based auth and role/preference state
docs/
  senior-discussion.md
```

## Run Locally

From the workspace root:

```powershell
cd C:\Users\aitha\Documents\vanguard-investment-platform
npm run serve:api
npm run serve:portfolio
npm run serve:market
npm run serve:shell
```

Default ports:

- API: `http://localhost:3000`
- Shell: `http://localhost:4200`
- Portfolio remote: `http://localhost:4201/remoteEntry.js`
- Market remote: `http://localhost:4202/remoteEntry.js`

## Routes

- `/` dashboard
- `/portfolio` lazy-loaded Portfolio micro-frontend
- `/market` lazy-loaded Market Data micro-frontend

If the portfolio remote fails to load, the shell displays `Portfolio service unavailable`.

## API

- `GET /api/portfolio`
- `GET /api/market`
- `GET /api/user`
- `POST /api/preferences`

Mock data is kept in memory for the challenge.

## Architecture Notes

The shell owns global layout, routing, auth context, and remote failure boundaries. The remote applications own their feature UI and data-fetching behavior, while shared contracts and components live in Nx libraries.

State management uses React Context plus `useReducer` because the shared state surface is intentionally small: current user, role, and dashboard preferences. For a larger platform with normalized entities, complex write flows, or offline cache behavior, Redux Toolkit or TanStack Query would be considered.

Webpack Module Federation shares `react`, `react-dom`, and `react-router-dom` as singletons to avoid duplicate React runtimes and router context issues.

## TypeScript

The workspace uses `strict: true`. The shared utilities demonstrate a generic `apiClient<TResponse, TBody>()` and `useFetch<T>()` hook. The code avoids `any` and uses typed domain models from `libs/shared-types`.

## Testing

Run:

```powershell
npm test
```

Coverage includes:

- Shared UI component rendering
- Auth provider behavior
- Formatting utilities
- Portfolio page loading data
- Market page loading data
- Shell navigation rendering with mocked remotes

## Bonus Features Included

- Feature preferences: `showMarketData`, `showPortfolio`
- Role model: `Admin`, `Investor`, `Advisor`
- Market refresh polling every 10 seconds
- Preference persistence endpoint

See `docs/senior-discussion.md` for the senior-level discussion answers.

## Deploy with GitHub and Render

1. Push this repository to GitHub.
2. In Render, choose **New > Blueprint** and connect the GitHub repository.
3. Render detects `render.yaml`; approve the `investment-platform` web service.

The production Express process serves the API, shell application, and both module-federation remotes from one Render URL. Every push to the connected GitHub branch triggers a new deployment.

Optional build-time overrides are available when the services are deployed separately:

- `NX_PUBLIC_API_BASE_URL`
- `NX_PUBLIC_PORTFOLIO_REMOTE_URL`
- `NX_PUBLIC_MARKET_REMOTE_URL`
