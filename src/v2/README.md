This directory will contain the v2 rebuild: TypeScript, TanStack Query, robust Supabase client with timeouts/retry, and improved structure.

Planned structure:
- app/ (providers: QueryClientProvider, AuthProvider)
- lib/ (supabase client + fetch wrapper)
- entities/ (generated types + Zod schemas)
- features/ (route-aligned features)
