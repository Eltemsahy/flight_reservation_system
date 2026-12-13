# Flight Reservation System

A flight reservation application with a React frontend and a PostgreSQL database exposed through PostgREST. Database schema, authentication, permissions and reservation rules are defined in SQL.

## Features

- **User Authentication**: Secure login and registration with JWT tokens
- **Flight Search**: Search flights by departure/destination airports and date
- **Seat Selection**: Interactive seat map for flight reservations
- **Reservation Management**: View and manage booked flights
- **Admin Panel**: Administrative functions for managing flights, passengers, and data
- **Database API**: A TypeScript Express API gateway forwards requests to PostgREST
- **Database Security**: JWT authentication and row-level security are enforced in PostgreSQL
- **Responsive Design**: Modern React UI with CSS styling

## Tech Stack

### Frontend

- TypeScript
- React 19
- Vite (build tool)
- React Router (routing)
- Axios (API calls)
- CSS and Bootstrap

### Backend

- TypeScript / Node.js (Express API gateway)
- PostgreSQL 16+
- PostgREST 12.2.3
- SQL schema, business logic and access policies (PostgreSQL remains the source of truth)

## Prerequisites

- PostgreSQL 16+
- PostgREST 12.2.3 (Windows x64 release)
- Node.js 20+
- npm or yarn

## Installation

1. **Clone the repository**

   ```bash
   git clone <repository-url>
   cd flight-reservation-app
   ```

2. **Database and API Setup (Windows, no Docker)**

   Follow the native PostgreSQL/PostgREST setup in [Backend/README.md](Backend/README.md). It creates the local database, applies the SQL files, and starts PostgREST. Docker Compose remains available there as an optional setup.

   The seeded admin account is `admin` / `Admin123`; change it after the first login.

3. **Install application dependencies**

   Open a separate PowerShell terminal at the project root, then run:

   ```bash
   npm install
   npm --prefix Backend/application install
   ```

   The frontend sends requests to `/api`; Vite forwards them to the TypeScript API on port `3001`, which forwards them to PostgREST on port `3000`. Set `POSTGREST_URL` for a different PostgREST address, `PORT` and `VITE_API_PROXY_TARGET` for a different local API port, or `VITE_API_URL=https://api.example.com/api` when the frontend and API are deployed on different origins.

## Architecture

The frontend is organized by product feature under `src/features/`, with shared
API infrastructure, components, constants and styles under `src/shared/`.
Feature API modules depend on the shared Axios client; UI components should use
their feature's API module rather than calling PostgREST directly.

The frontend and application API are TypeScript. The API in
`Backend/application/` is an Express gateway that forwards `/api/*` requests
to PostgREST while preserving request methods, query parameters, and
authorization headers. PostgreSQL and PostgREST remain the data and business
logic layer; SQL, permissions, and row-level security are unchanged. Keep
future payment, notification, and flight-data integrations on the server side,
never in the Vite frontend.

Flight search and Admin Panel lists use PostgREST `limit`/`offset` pagination.
The UI fetches one extra row to determine whether a next page is available.

TypeScript does not validate PostgREST responses at runtime. Generate or
maintain API types from the database schema and add runtime validation at
important boundaries when stronger guarantees are needed.

## Running the Application

1. **Start PostgreSQL and PostgREST**

   Start the PostgreSQL Windows service, then start PostgREST using the command in [Backend/README.md](Backend/README.md). Keep the PostgREST terminal open.

2. **Start the application API and frontend**

   With both dependency sets installed, run at the project root:

   ```bash
   npm run dev
   ```

   This starts the TypeScript API and Vite together. PostgreSQL and PostgREST
   must already be running.

3. **Access the Application**
   - Frontend: http://localhost:5173
   - TypeScript API health: http://localhost:3001/health
   - PostgREST API: http://localhost:3000
   - PostgreSQL: localhost:5432

## API Endpoints

The PostgREST routes and RPC request bodies are documented in [Backend/README.md](Backend/README.md). Frontend requests go through `http://localhost:3001/api`; the direct PostgREST root (`http://localhost:3000/`) returns its OpenAPI description.

## Database Schema

The application uses the following main entities:

- Users
- Flights
- Passengers
- Reservations
- Seats
- Airports
- Airlines
- Countries
- Payments
- Tickets
- Promotions

## Project Structure

```
flight-reservation-app/
├── Backend/
│   ├── application/
│   │   ├── src/app.ts         # Express API gateway and PostgREST proxy
│   │   ├── src/index.ts       # TypeScript server entry point
│   │   └── tests/             # API gateway tests
│   ├── docker-compose.yml   # Optional PostgreSQL + PostgREST containers
│   ├── postgrest.conf.example # Native PostgREST settings
│   ├── 01_init.sql          # Roles and schemas
│   ├── 02_tables.sql        # Tables and constraints
│   ├── 03_functions.sql     # Business logic and RPCs
│   ├── 04_security.sql      # Grants and row-level security
│   └── 05_seed.sql          # Initial reference data
├── src/
│   ├── features/            # auth, flights, booking, reservations, admin, home
│   ├── shared/              # API client, reusable UI, constants and styles
│   ├── assets/              # Static assets
│   ├── App.tsx              # Route composition
│   └── main.tsx             # Frontend entry point
├── tests/
│   ├── unit/                # Test scaffold; no tests added yet
│   └── integration/         # Test scaffold; no tests added yet
├── .github/workflows/ci.yml # Lint, test and production build
├── public/                  # Public assets
└── package.json             # Frontend dependencies
```

## Checks and Tests

Run the TypeScript lint, tests, and production builds from the project root:

```bash
npm run lint
npm test
npm run build
```

`npm test` builds and runs the TypeScript API gateway tests for health checks
and transparent request forwarding. GitHub Actions runs lint, tests, and both
production builds on pushes and pull requests.

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License - see the LICENSE file for details.
