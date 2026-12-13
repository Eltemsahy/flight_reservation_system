# TypeScript application API

This folder contains the TypeScript Express API gateway. It exposes `/health`
and proxies `/api/*` requests to PostgREST, forwarding the HTTP method, query
string, request body, and authorization headers. PostgreSQL and PostgREST
remain responsible for persistence, SQL business logic, and row-level security.

Run `npm install` here once, then use `npm run dev` for the watcher,
`npm run build` to compile to `dist/`, `npm start` to run the compiled server,
and `npm test` for gateway tests. `POSTGREST_URL`, `PORT`, and
`FRONTEND_ORIGIN` configure the upstream API, listen port, and allowed browser
origin respectively.

Payment credentials and webhook secrets must remain server-side and be supplied
through deployment environment configuration. Provider calls should be
idempotent where possible, and webhook handlers should verify provider
signatures before changing reservation or payment state.
