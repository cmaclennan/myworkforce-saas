export function initSentry() {
  const dsn = import.meta.env.VITE_SENTRY_DSN as string | undefined
  if (!dsn) return
  // Example: initialize Sentry here if DSN is provided
  // Sentry.init({ dsn, tracesSampleRate: 0.1 })
}
