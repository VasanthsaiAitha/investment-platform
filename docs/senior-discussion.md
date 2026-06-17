# Senior Discussion

## Module Federation

### How would you version remote applications?

Version remotes independently, publish immutable assets per release, and let the shell resolve a tested manifest rather than hard-coding only one remote URL. A practical enterprise setup is `remote-manifest.json` per environment, with each remote entry pointing to a semver or build-hash path. Production promotes a known-good manifest, not whatever was most recently deployed.

### How would you prevent shared dependency conflicts?

Declare critical packages like `react`, `react-dom`, and `react-router-dom` as singleton shared dependencies with compatible required versions. In CI, validate dependency ranges across all MFEs and fail builds when a remote introduces an incompatible peer range. Runtime observability should also capture federation load failures and version metadata.

### What challenges arise in enterprise MFEs?

Common problems include independent deployment governance, UX drift, duplicate dependencies, unclear ownership boundaries, inconsistent accessibility quality, cross-team release coordination, and difficult end-to-end debugging. The strongest mitigation is a small platform contract: shared design system, shared auth/session model, shared telemetry, manifest governance, and explicit domain ownership.

## React

### When would you use useMemo incorrectly?

`useMemo` is often misused around cheap calculations, unstable dependencies, or values that do not affect meaningful render cost. It can make code harder to read while adding little benefit. Use it when referential stability matters for memoized children or when a calculation is measurably expensive.

### Explain React rendering lifecycle.

React calls components to compute a new UI tree during render. It compares that tree with the previous tree, then commits the minimal DOM changes. Effects run after commit, and cleanup runs before the next effect or unmount. State updates schedule new renders; parent renders can also cause child renders unless memoization or stable boundaries prevent it.

### How would you debug excessive renders?

Start with React DevTools Profiler to identify which components render and why. Add targeted logging only around suspicious boundaries, inspect changing props, stabilize callback/object props with `useCallback` or `useMemo` where useful, and split large components so state updates are closer to the UI they affect.

## Architecture

### How would you scale this to 20 micro-frontends?

Move remote discovery into a manifest service, enforce ownership boundaries with Nx tags, centralize design system and telemetry libraries, use contract tests for shared APIs, and define a release process that promotes compatible remote sets together. The shell should stay thin: route composition, auth, layout, observability, and failure handling.

### How would you implement authentication across MFEs?

The shell should own login, token refresh, session lifetime, and user context. Remotes should consume a shared auth contract rather than implement their own login flows. For API calls, use a shared client that attaches tokens and handles authorization failures consistently. Roles and entitlements should come from the backend, with the frontend using them for UX gating only.

### How would you monitor frontend performance?

Capture Core Web Vitals, route transition timing, remote loading time, API latency, JavaScript errors, and federation failures. Include remote name and version in telemetry so regressions can be attributed quickly. Use synthetic monitoring for critical investor flows and real-user monitoring for production behavior.

## Bonus Topics

### Real-time updates

Polling is simple and reliable for this challenge. For production market data, Server-Sent Events are a good fit for one-way quote streams, while WebSocket is better for bidirectional trading or subscription control.

### Feature flags

Feature flags should be evaluated from a central service and exposed through a shared contract. Flags need ownership, expiry dates, and auditability, especially in a financial portal.

### Role-based access

Roles like `Admin`, `Investor`, and `Advisor` should be enforced by the API. The frontend can hide or disable UI, but it should never be the source of truth for authorization.
