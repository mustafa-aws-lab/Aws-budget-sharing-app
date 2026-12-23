# HOMEFOLIO

HOMEFOLIO is a shared household dashboard for expenses, settlements and recurring chores. It uses Next.js 16, React 19, TypeScript, Prisma, PostgreSQL, Auth.js, Tailwind CSS and Lucide.

## Basic AWS deployment

I deployed HOMEFOLIO on a single Ubuntu EC2 instance in the Stockholm region (`eu-north-1`). PM2 manages the Next.js process. The app uses Prisma to read and write household records in Amazon RDS for PostgreSQL.

### Troubleshooting a stale deployment

After updating the sign-in page, I pulled from GitHub on EC2. Git reported that the branch was up to date, but the server still showed the previous page. The new code was on a different branch. I switched to the branch containing the update and rebuilt the app.

For the same symptom, start in the application directory on EC2.

1. Run `git branch --show-current` and `git log -1 --oneline`. Compare both with the intended GitHub revision before rebuilding.
2. Check the database target, then use `npx prisma migrate status` to identify pending migrations.
3. After building the intended revision with `npm run build`, use `pm2 list` to identify the app and `pm2 restart <app-name>` to reload it.
4. Open the sign-in page in a fresh browser session. Check the expected change, then sign in with a test account and open a household to verify database access.

## How it works

Create an account, then create a household or join one with its six-character invite code. The household owner can regenerate the code. Members can record expenses, choose who shares each expense, and manage chores. Amounts are stored as integer minor units. The household currency can be USD or PKR. Changing it changes the displayed currency and does not convert amounts.

The dashboard calculates net balances from unsettled expenses and earlier recorded payments. Members can send one settlement request at a time. Each person involved acknowledges the request before the owner approves it. The owner can reject it, and the requester can cancel it. Approval marks only the expenses captured in the request as settled. Changed expenses require a new request. Receipts retain the requester, acknowledgments, decision, date and expense details. Approved receipts can be removed from an individual’s visible history and restored. Older payment records remain visible.

The creator or owner can edit and delete an unsettled expense. Settled expenses cannot be edited or deleted. Chores can be one-time or weekly. Completing a weekly chore advances its due date seven days and rotates the assignee.

## Local setup

1. Install Node.js and PostgreSQL. Create a local database.
2. Copy `.env.example` to `.env` and supply local database values.
3. Run `npm ci`.
4. Run `npx prisma migrate deploy` against the local database.
5. Run `npm run dev` and open `http://localhost:3000`.

The environment variables are listed in `.env.example`. `DATABASE_URL` is the application connection. `DIRECT_URL` is the direct PostgreSQL connection for migrations and backups. `AUTH_SECRET` and `AUTH_URL` are used by Auth.js. `POSTGRES_PASSWORD` is used by the local Compose configuration when applicable.

## Commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run lint` | Run ESLint |
| `npm test` | Run Vitest |
| `npm run build` | Generate Prisma Client and build Next.js |
| `npm start` | Start the production build |

Builds do not apply migrations. Run migrations separately against the intended database. The migration for expense splits snapshots current household members for existing expenses. Existing settlement and payment history is retained.

## Manual walkthrough

1. Register account A, create a household and copy its invite code.
2. Register account B in another browser session and join using the code.
3. Add an expense with both members selected. Check the balances and ledger.
4. From B, choose Settle up and send a request. Confirm A sees the pending request and B sees the waiting message.
5. Approve from A. Check that the included expenses are settled and appear in history. Add an expense after a request and confirm it remains unsettled after approval.
6. Try rejection and requester cancellation on separate requests. Try editing an unsettled expense and filtering the ledger.
7. Create a weekly chore and complete it to see the next assignee and due date.

## EC2 deployment script

`scripts/deploy-ec2.sh` is prepared for a checkout managed by PM2. It pulls the current branch, installs dependencies, writes a PostgreSQL custom-format backup, applies migrations, builds and restarts the named PM2 application. It requires `git`, Node.js, npm, `pg_dump` and PM2. Set `DIRECT_URL` in the script environment. `BACKUP_DIR` defaults to `../homefolio-backups` and `PM2_APP` defaults to `homefolio`. The application also needs its normal environment variables.

The script has not been run. Check the target branch, database connection and backup location before using it. Keep backups outside the repository.
