This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Appointment scheduling database rule

Prisma 8 cannot represent the PostgreSQL exclusion constraint in the data
contract. Apply the idempotent SQL after the appointments table has been
migrated:

```powershell
Get-Content src/prisma/constraints.sql -Raw | docker compose exec -T db psql -v ON_ERROR_STOP=1 -U agenda -d agenda
```

To verify it, run `src/prisma/exclusion-test.sql` the same way without
`ON_ERROR_STOP`. Its two overlap inserts should report violations of
`appointments_no_overlap`; the script rolls back all test records.

## Prisma contract capabilities

The contract requires PostgreSQL 15 or newer. After deploying a contract
capability change, sign each existing database once with its `DATABASE_URL`:

```bash
npx prisma db sign --no-advance-ref
```

Run this after the new application code is live against that database. It
updates Prisma's contract signature; it does not apply a table migration. Do
not add it to the application startup process.

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
