# Hospital appointment API

TypeScript CRUD functions using Prisma 7 and PostgreSQL.

## Local setup

1. Install Node.js and PostgreSQL.
2. Run `npm ci`.
3. Copy `.env.example` to `.env` and set `DATABASE_URL` to your local PostgreSQL connection URL for `hospital_api`. URL-encode special characters in the password.
4. Run `npx tsx scripts/setup-db.ts` to create the database and tables. The account needs permission to create a database. Existing tables are left intact.
5. Run `npx prisma db pull` to inspect the database. The committed schema contains the cleaned names and mappings. If you run introspection, restore those names from the committed schema before generating.
6. Run `npx prisma generate`, then `npx prisma db seed`.
7. Run `npx tsx src/test.ts` and `npx tsc --noEmit`.

The included SQL defines a three-table teaching schema. Replace it and reconcile the Prisma schema if your lesson specifies different columns. Seed records are fictional. The test creates uniquely named records and deletes them after successful checks.

## Test output

The image below is a terminal-style rendering of the captured test output.

![Successful CRUD test output](docs/test-output.png)

## Files

- `prisma/ddl.sql` and `prisma/schema.prisma` define the database and mapped Prisma models.
- `src/lib/prisma.ts` provides the shared Prisma client.
- `src/patients.ts`, `src/doctors.ts`, and `src/appointments.ts` contain CRUD operations.
- `src/seed.ts` seeds sample data and `src/test.ts` exercises every operation.
