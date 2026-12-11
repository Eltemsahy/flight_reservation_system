# Flight Reservation System

A flight reservation application with a React frontend and a PostgreSQL database exposed through PostgREST. Database schema, authentication, permissions and reservation rules are defined in SQL.

## Features

- **User Authentication**: Secure login and registration with JWT tokens
- **Flight Search**: Search flights by departure/destination airports and date
- **Seat Selection**: Interactive seat map for flight reservations
- **Reservation Management**: View and manage booked flights
- **Admin Panel**: Administrative functions for managing flights, passengers, and data
- **Database API**: PostgREST exposes PostgreSQL tables, views and RPC functions directly to the frontend
- **Database Security**: JWT authentication and row-level security are enforced in PostgreSQL
- **Responsive Design**: Modern React UI with CSS styling

## Tech Stack

### Frontend

- React 19
- Vite (build tool)
- React Router (routing)
- Axios (API calls)
- CSS and Bootstrap

### Backend

- PostgreSQL 16+
- PostgREST 12.2.3
- SQL schema, business logic and access policies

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

3. **Frontend Setup**

   Open a separate PowerShell terminal at the project root, then run:

   ```bash
   npm install
   ```

   The frontend uses `http://localhost:3000` by default. Set `VITE_POSTGREST_URL` in a local Vite environment file if PostgREST is hosted elsewhere.

## Architecture

The frontend is organized by product feature under `src/features/`, with shared
API infrastructure, components, constants and styles under `src/shared/`.
Feature API modules depend on the shared Axios client; UI components should use
their feature's API module rather than calling PostgREST directly.

PostgreSQL and PostgREST remain the running backend. The JavaScript folders in
`Backend/application/` are scaffolding for a future modular application layer;
they are not currently started by the project. Keep payment-provider,
notification, and flight-data integrations on that server-side boundary. Never
put provider secrets or direct provider calls in the Vite frontend.

Flight search and Admin Panel lists use PostgREST `limit`/`offset` pagination.
The UI fetches one extra row to determine whether a next page is available.

### Future TypeScript Migration

The frontend is currently JavaScript. If the project continues to grow, migrate
incrementally rather than rewriting it all at once:

1. Add TypeScript with JavaScript support enabled so `.js`/`.jsx` and
   `.ts`/`.tsx` can coexist during the transition.
2. Start with shared API code and define types for flight, passenger,
   reservation, and pagination data.
3. Convert feature modules and UI components a feature at a time, tightening
   compiler checks as coverage improves.
4. Add focused tests for booking and pagination as those areas are migrated.

Keep SQL, CSS, and static assets unchanged. TypeScript checks compile-time
contracts; it does not validate PostgREST responses at runtime. For stronger
API guarantees, generate or maintain types from the database/API schema and
consider runtime validation at important boundaries. The future
`Backend/application/` scaffold has no JavaScript implementation to migrate yet.

## Running the Application

1. **Start PostgreSQL and PostgREST**

   Start the PostgreSQL Windows service, then start PostgREST using the command in [Backend/README.md](Backend/README.md). Keep the PostgREST terminal open.

2. **Start the Frontend**

   In a separate terminal at the project root, run:

   ```bash
   npm run dev
   ```

3. **Access the Application**
   - Frontend: http://localhost:5173
   - PostgREST API: http://localhost:3000
   - PostgreSQL: localhost:5432

## API Endpoints

The PostgREST routes and RPC request bodies are documented in [Backend/README.md](Backend/README.md). The API root (`http://localhost:3000/`) returns its OpenAPI description.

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
│   │   ├── src/modules/       # Future domain modules
│   │   ├── src/integrations/  # Payment, notification and flight-data adapters
│   │   └── tests/             # Future application-layer tests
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
│   ├── App.jsx              # Route composition
│   └── main.jsx             # Frontend entry point
├── tests/
│   ├── unit/                # Test scaffold; no tests added yet
│   └── integration/         # Test scaffold; no tests added yet
├── .github/workflows/ci.yml # Lint, test and production build
├── public/                  # Public assets
└── package.json             # Frontend dependencies
```

## Checks and Tests

Run the frontend checks from the project root:

```bash
npm run lint
npm test
npm run build
```

The test command uses Node's built-in test runner. Unit and integration test
folders are in place, but no test cases have been added yet. GitHub Actions runs
these checks on pushes and pull requests.

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License - see the LICENSE file for details.
