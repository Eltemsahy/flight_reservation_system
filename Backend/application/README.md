# Application-layer scaffold

This folder is a JavaScript-only starting point for application workflows that
should not live in React or provider-specific code. The current running API is
still PostgreSQL plus PostgREST; no application server or third-party adapter
is implemented here yet.

Keep future code organized by domain under `src/modules/`. Put external-service
clients behind adapters under `src/integrations/`, and call those adapters from
domain workflows rather than from UI components or database triggers.

Payment credentials and webhook secrets must remain server-side and be supplied
through deployment environment configuration. Provider calls should be
idempotent where possible, and webhook handlers should verify provider
signatures before changing reservation or payment state.
