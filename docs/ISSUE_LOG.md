# External Link Return: Indefinite Loading Spinner / HTTP Hang

Last updated: 2025-10-07

## Summary

After opening an external document link (new tab) and returning to the app, most pages show a spinner indefinitely. The Dashboard (no data fetch) usually renders. Pages that make API calls sometimes hang; in-code timeouts then surface a “connection stalled” message.

## Impact

- Users returning from external links are unable to load data without a manual refresh.
- The issue is intermittent; sometimes the next click works, sometimes not.

## Environment

- App: React 18 + Vite, `@supabase/supabase-js` 2.74.0
- Browsers: Chrome 141, Edge 141 (repro confirmed in both)
- Backend: Supabase (HTTP/3 via Cloudflare)

## Observed Behavior

1. Initial load: Auth session resolves and data loads normally.
2. Open external doc (target=_blank).
3. Return to app: First API call after focus may hang (e.g., `supabase.auth.getSession()` or REST query).
4. Manual test button may timeout (~3s) and display a refresh prompt.

## Logs (Frontend excerpts)

- Auth init: session resolves, user data loads via `User.me()`.
- After tab return: `SIGNED_IN` event observed; some subsequent calls appear to hang until timeout logic triggers.

## HAR Analysis

- `localhost.har`: All Supabase requests 200 OK, normal wait times; no `_error` entries.
- `localhost2.har`: Same; requests to `rest/v1/*` return 200 with typical wait (~80–90ms). No captures include a truly stalled request. Conclusion: we need a HAR captured during the actual hang window (with pending request still in-flight) to see timing phase (Stalled vs Waiting/TTFB).

## Root-Cause Hypotheses (Current)

- Transient network/connection stall on tab visibility restore (HTTP/3/QUIC resumption/connection reuse across focus changes).
- Less likely: auth state inconsistencies (logs show coherent state), multiple client instances (warnings only when explicitly created in test), URL session detection (disabled), or RLS errors (queries succeed when not hung).

## Changes Implemented

Frontend auth/data flow:
- `src/hooks/useAuth.jsx`: Singleton state; throttled initial session check; dev-gated console logs.
- Pages: Removed direct `User.me()` calls; all use `useAuth()` user object.
- `src/lib/supabase.js`: `detectSessionInUrl: false`.
- `src/pages/MyProfile.jsx`: Connection test with timeout; replaced blocking `alert` with inline banner + Refresh button (non-blocking UI).

Bugfixes & cleanup:
- Date formatting guards for `Invalid time value`.
- Replaced admin API calls with RLS-safe queries.
- Favicon 404 note added to README; test button hidden in production; dev-only logging gates.

## What Did NOT Work (and were reverted)

- Forcing visibility/focus handlers in auth; extra listeners caused navigation issues.
- Timeout-based “fixes” that let UI render without data.
- Creating a fresh Supabase client per call (did not prevent hangs).

## Current Status

- Issue reproducible after returning from external tab; not captured in HAR as a pending request yet.
- When it occurs, our dev-only timeout reveals the hang early and surfaces a banner for refresh.

## Next Steps (Proposed)

1. Capture HAR during a hang:
   - DevTools Network: Preserve log, trigger issue, keep hung request visible, export HAR.
   - Note the exact URL and Timing breakdown (focus on Waiting/TTFB vs Stalled).
2. Add minimal health-check gating (feature-flagged):
   - On `visibilitychange` back to visible, perform a single HEAD/GET health check to `rest/v1/` with a short timeout.
   - If healthy, proceed with queued data loads; if not, surface non-blocking banner (no auto-refresh).
3. Consider HTTP/3 fallback test:
   - Temporarily force HTTP/2 by using `https://<project>.supabase.co/rest/v1/...` behind `fetch` with `cache: 'no-store'` and compare behavior.
4. Verify no service worker interference (none present) and no extensions affecting requests (repro in Edge too suggests environment-wide behavior).

## Decision Log

- 2025-10-07: Disabled session-in-URL detection; updated auth singleton; removed admin APIs; added DEV log gates; inline refresh UI instead of alerts.

## Attachments

- `localhost.har`: normal (no hang captured)
- `localhost2.har`: normal (no hang captured)
