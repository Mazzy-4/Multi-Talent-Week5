# Multi-Talent | Week 5 Foundation Build

Week 5 backend foundation for the Multi-Talent capstone. Stack: Node.js, TypeScript, Express, PostgreSQL and Prisma ORM.

## Requirements
Node.js 20+, npm, Docker with Compose, and Git.

## Setup
1. Copy `.env.example` to `.env` and set a unique `JWT_SECRET` of at least 32 characters.
2. Run `npm install`.
3. Start PostgreSQL: `docker compose up -d`.
4. Generate Prisma Client: `npm run prisma:generate`.
5. Apply checked-in SQL migration: `npm run db:deploy`.
6. Seed test data: `npm run db:seed`.
7. Start API: `npm run dev`.
8. In another terminal run `npm run test:smoke`.

Base URL: `http://localhost:4000`

Demo credentials: `demo@multitalent.local` / `DemoPass123!` (local demonstration only; change before any shared deployment).

## API
- `GET /api/health` (public)
- `POST /api/auth/register` and `POST /api/auth/login` (public)
- `GET /api/workspaces/current` (JWT)
- `GET /api/posts`, `POST /api/posts`, `GET /api/posts/:id`, `PATCH /api/posts/:id`, `DELETE /api/posts/:id` (JWT)
- `GET /api/schedules`, `POST /api/schedules` (JWT)

Protected routes require `Authorization: Bearer <token>`. Post and schedule queries are workspace-scoped. Scheduling is allowed only for approved posts.

## Included database entities
User, Workspace, Membership, SocialAccount, ContentPost, Approval, ScheduleJob, PublishAttempt and AuditEvent. PostgreSQL enums, foreign keys, uniqueness constraints and indexes are included in the migration.

## Demonstration commands
```bash
curl http://localhost:4000/api/health
curl -X POST http://localhost:4000/api/auth/login -H 'Content-Type: application/json' -d '{"email":"demo@multitalent.local","password":"DemoPass123!"}'
# Use the returned JWT:
curl http://localhost:4000/api/posts -H 'Authorization: Bearer YOUR_TOKEN'
```

## Scope limitations
This foundation build does not implement AI generation, a background publishing worker, or real Instagram/Facebook/LinkedIn OAuth and publishing. The seeded Instagram account is placeholder metadata only. `tokenCiphertext` is reserved for encrypted provider credentials; do not store real tokens until authenticated encryption and external key management are implemented. Production hardening still requires role-level authorization, rate limiting, CORS allow-listing, stronger session/refresh-token handling, automated tests, monitoring and deployment secrets.

## Git history
Semantic commits are included in the local repository. Push this repository to a public Git host before submitting the repository URL.
