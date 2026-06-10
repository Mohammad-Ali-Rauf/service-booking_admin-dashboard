# Service Booking Admin Dashboard

A compact MVP for appointment-based businesses. Manage bookings, clients, services, and availability through a clean admin interface.

## Features

- **Authentication** — Secure login with email/password, session-based auth via NextAuth.js. Passwords hashed with bcryptjs (12 rounds).
- **Role-based access** — Admin and staff roles. Admins manage services and settings; staff handle day-to-day bookings and clients.
- **Dashboard** — At-a-glance overview of today's bookings, total clients, services, and upcoming appointments.
- **Bookings** — Full CRUD: create, edit, reschedule, complete, or cancel appointments. Overlap detection prevents double-booking.
- **Clients** — Store and manage customer information with booking history.
- **Services** — Define service offerings with duration, pricing, and color coding (admin-only).
- **Availability** — Day-based view showing booked and free time slots (7 AM - 8 PM).
- **Concurrent safety** — Database transactions ensure slot integrity when multiple staff access the system simultaneously.

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS v4 |
| Database | SQLite via Prisma ORM |
| Auth | NextAuth.js v5 (Credentials) |
| Deployment | Docker, Docker Compose |
| CI/CD | Dagger |

SQLite is used by default — zero configuration, data lives in a single file. To migrate to PostgreSQL, update `prisma/schema.prisma` and the connection string.

## Getting Started

### Prerequisites

- Node.js 20+
- pnpm (install with `npm install -g pnpm`)

### Setup

```bash
pnpm install
pnpm prisma generate
pnpm prisma db push
pnpm tsx src/scripts/seed.ts
```

### Development

```bash
pnpm dev
```

Open http://localhost:3000 and sign in:

```
Email:    admin@example.com
Password: admin123
```

### Production

```bash
pnpm build
pnpm start
```

### Docker

```bash
docker compose up --build
```

The SQLite database is persisted in a Docker volume.

### Dagger CI/CD

```bash
dagger call build --source=.
dagger call lint --source=.
```

## Project Structure

```
├── prisma/schema.prisma           # Database schema
├── src/
│   ├── app/
│   │   ├── dashboard/              # Protected dashboard pages
│   │   │   ├── page.tsx            # Dashboard home
│   │   │   ├── bookings/           # Booking management
│   │   │   ├── clients/            # Client management
│   │   │   ├── services/           # Service management
│   │   │   └── availability/       # Day view with time slots
│   │   ├── login/                  # Login page
│   │   └── api/
│   │       ├── auth/[...nextauth]  # NextAuth API route
│   │       └── availability        # Availability data API
│   ├── components/
│   │   ├── Sidebar.tsx             # Navigation (role-aware)
│   │   └── DatePicker.tsx          # Date navigation component
│   ├── lib/
│   │   ├── auth.ts                 # NextAuth config
│   │   ├── prisma.ts               # Prisma client
│   │   ├── actions.ts              # Server actions (CRUD)
│   │   └── format.ts               # Formatters
│   ├── types/next-auth.d.ts        # Auth type extensions
│   ├── middleware.ts                # Route protection
│   └── scripts/seed.ts             # Seed admin + services
├── Dockerfile
├── docker-compose.yml
└── ci/main.ts                      # Dagger pipeline
```

## Security

- Passwords hashed with bcryptjs (12 salt rounds)
- Session-based authentication via NextAuth.js
- All dashboard routes protected by middleware
- Server actions verify authentication and role
- Overlap detection in transactions prevents double-booking
- SQLite database is file-level, not exposed to the network

## Data Model

- **User** — Admin or staff, each with email/password login
- **Client** — Customer with contact info and booking history
- **Service** — Offerings with name, duration, price, color
- **Booking** — Appointment linking client to service, with time window and status (confirmed, completed, cancelled)

Bookings have conflict detection: the system will not allow two non-cancelled bookings to overlap in time.

## License

Apache 2.0
