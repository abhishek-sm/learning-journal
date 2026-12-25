# Learning Journal

**Live:** [learning-journal-three-ebon.vercel.app](https://learning-journal-three-ebon.vercel.app/)

This isn't some big technical project. I just made myself a website where I can write about whatever I'm interested in at the moment — things I'm learning, stuff that intrigues me, random topics I want to dig into. It's a personal space to post and keep track of it all.

## What's in here

- A public site with articles, categories, search, dark mode, RSS feed, and a sitemap.
- A private admin area (`/admin`) where I write, edit, and manage everything — articles, categories, drafts, and site settings.
- Articles are written in Markdown with syntax highlighting (Shiki), math rendering (KaTeX), table of contents, and auto-generated reading time.
- Tags, featured articles, cover images, and scheduled publishing.
- Landing page and about page content are editable from the admin settings.

## Tech stack

| Layer       | What                                                     |
|-------------|----------------------------------------------------------|
| Framework   | [Next.js](https://nextjs.org/) (App Router, React 19)   |
| Language    | TypeScript                                               |
| Styling     | Tailwind CSS                                             |
| Database    | PostgreSQL ([Neon](https://neon.tech/) in production)    |
| ORM         | [Prisma](https://www.prisma.io/)                         |
| Auth        | JWT sessions (jose + bcrypt), single admin account       |
| Markdown    | next-mdx-remote, remark-gfm, remark-math, rehype-pretty-code |
| Hosting     | [Vercel](https://vercel.com/)                            |
| UI          | Radix UI primitives, Lucide icons, Sonner toasts         |

## Project layout

```
blog/
  src/
    app/          Pages, routes, and server actions
    components/   Shared UI components
    lib/          Prisma client, auth, queries, utilities
    middleware.ts  Auth route protection
  prisma/
    schema.prisma  Database schema
    seed.ts        Initial admin account and starter content
```

## Running locally

You need Node.js and a PostgreSQL database. You can spin one up with Docker or use a hosted instance like Neon.

```bash
cd blog
npm install
cp .env.example .env   # then fill in your values
npm run db:push
npm run db:seed
npm run dev
```

Open `http://localhost:3000`. Admin login is at `/admin/login` with the credentials from your `.env`.

### Quick Postgres via Docker

```bash
docker run --name learning-journal-db \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=learning_journal_db \
  -p 5432:5432 \
  -d postgres:16
```

Then set this in `.env`:

```
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/learning_journal_db"
```

## Database changes with Prisma & Neon

Prisma manages database schema changes through **migrations**. The `schema.prisma` file defines the desired database structure, while migration files keep track of how that structure evolves over time.

### Workflow

**1. Update the schema**

Make your changes in `prisma/schema.prisma` (add a model, column, relationship, etc.).

**2. Create and apply a migration locally**

```bash
npx prisma migrate dev --name add_new_columns
```

This generates a SQL migration inside `prisma/migrations/`, applies it to your local database, and updates Prisma Client.

**3. Review and commit**

Review the generated SQL before applying it to production. Commit both `prisma/schema.prisma` and `prisma/migrations/`.

**4. Apply migrations to Neon (production)**

Set `DATABASE_URL` to your Neon production connection string, then:

```bash
npx prisma migrate status
npx prisma migrate deploy
```

`migrate deploy` applies pending migrations without resetting existing data.

### Important things to remember

- Always commit migration files — they are the database change history.
- Never use `migrate dev` on production.
- Avoid `db push` for normal development when using migration-based workflows.
- Never modify or delete migrations that have already been applied.
- Keep local, preview, and production databases separate.
- Review generated SQL before applying production migrations.

**Mental model:** Update schema → Generate migration → Review → Commit → Deploy migration to Neon.

## Useful commands