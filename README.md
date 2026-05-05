# Grenada Track

Track and Field leaderboards and records for Grenada athletics.

## Tech Stack

- **Framework:** Next.js 14 with App Router
- **Language:** TypeScript
- **Database:** Prisma ORM with SQLite (development)
- **Testing:** Vitest
- **Styling:** Tailwind CSS
- **Linting:** ESLint

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn

### Installation

1. Install dependencies:
```bash
npm install
```

2. Set up the database:
```bash
npx prisma migrate dev
```

This creates the SQLite database and applies all migrations.

3. Generate Prisma client:
```bash
npm run prisma:generate
```

### Running the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser to see the application.

### Running Tests

```bash
npm test
```

Run tests with UI:
```bash
npm run test:ui
```

### Database Management

**View the database with Prisma Studio:**
```bash
npm run prisma:studio
```

**Create a new migration after schema changes:**
```bash
npx prisma migrate dev --name <migration_name>
```

## Project Structure

```
├── app/                 # Next.js App Router pages and layouts
├── src/                 # Source code
│   └── lib/            # Utilities and clients
│       └── prisma.ts   # Prisma client singleton
├── prisma/             # Prisma ORM configuration
│   └── schema.prisma   # Database schema
├── tests/              # Test files
├── public/             # Static assets
└── node_modules/       # Dependencies
```

## Database Schema

### Athlete Model

Stores basic athlete information:
- `id` - Unique identifier (CUID)
- `firstName` - First name
- `lastName` - Last name
- `dateOfBirth` - Date of birth (used for age group computation)
- `createdAt` - Record creation timestamp
- `updatedAt` - Last update timestamp

## Environment Variables

See `.env.example` for required environment variables.

For local development, create a `.env` file:
```
DATABASE_URL="file:./dev.db"
```

## Build & Deployment

Build for production:
```bash
npm run build
```

Start production server:
```bash
npm start
```

## License

Proprietary — Grenada Athletics
