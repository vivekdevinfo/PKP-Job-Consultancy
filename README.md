# PKP Career Connect

*Your Career. Our Commitment.*

Job placement and career services platform for PKP Job Consultancy. This repository holds the
Phase 1 MVP, built sprint by sprint from the product blueprint (architecture, sitemap, journeys,
design system, schema and API spec).

## Layout

| Path | What it is |
| --- | --- |
| `apps/api` | Spring Boot 4 (Java 21) modular monolith: REST API at `/api/v1`, PostgreSQL via Flyway, sessions in Redis |
| `apps/web` | Next.js 16 (React 19, TypeScript, Tailwind CSS 4): public site and role dashboards; proxies `/api` to the API |
| `infra/docker-compose.yml` | Local PostgreSQL 16, Redis 7 and Mailpit (catches outgoing email) |
| `.github/workflows/ci.yml` | Tests, lint, type check, builds and Docker images on every pull request |

## Run locally with only Java 21 and Maven (no Docker, no Node.js)

For locked-down laptops. Dev only: never use this profile on a server.

```bash
cd apps/api
mvn -Plocal spring-boot:run        # Windows: set JAVA_HOME to a JDK 21 first
```

Open http://localhost:8080. The `local` profile starts an embedded PostgreSQL 16 (binaries come from
Maven Central; data is kept in `~/.pkp-career-connect/local-db`), keeps sessions in memory, serves the
prebuilt web app from `apps/web/dist-static`, and prints verification and password-reset links in the
console instead of emailing them. After changing the web app, regenerate the static build on a machine
with Node.js: `cd apps/web && STATIC_EXPORT=1 npx next build`.

## Run locally (full stack)

```bash
docker compose -f infra/docker-compose.yml up -d        # postgres, redis, mailpit
(cd apps/api && mvn spring-boot:run)                    # http://localhost:8080
(cd apps/web && npm install && npm run dev)             # http://localhost:3000
```

Verification and password-reset emails land in Mailpit at http://localhost:8025.
To run everything in containers: `docker compose -f infra/docker-compose.yml --profile full up --build`.

## Tests

```bash
(cd apps/api && mvn verify)            # integration tests against the local postgres and redis
(cd apps/web && npm run lint && npx tsc --noEmit && npm run build)
```

## Sprint 1 scope (this scaffold)

- Registration for job seekers and employers, with recorded consent to the terms and privacy notice (versioned)
- Email verification, sign-in, sign-out, forgot and reset password (single-use hashed tokens; reset signs out every device)
- Server-side sessions in Redis with an `HttpOnly`, `SameSite=Lax` cookie; CSRF protection; Argon2id password hashing
- Roles: candidate, employer, recruiter, consultant, admin, super admin (staff roles cannot self-register)
- Rate limits on sign-up, sign-in and reset; append-only audit log; RFC 9457 error responses
- Homepage and design tokens, auth pages, a role-aware dashboard shell, services, job search placeholder and legal placeholders

## Placeholders

Business details in `apps/web/src/lib/site.ts` (address, phone, email, GSTIN, grievance officer, prices) are
bracketed placeholders. Legal pages are marked as drafts and need a lawyer's review before launch.
The site shows no jobs, testimonials, partners or statistics until real, approved data exists.

## Production settings

Set `COOKIE_SECURE=true`, `WEB_BASE_URL`, `MAIL_HOST`/`MAIL_USER`/`MAIL_PASSWORD`, `MAIL_FROM`, `DB_URL`,
`DB_USER`, `DB_PASSWORD` and `REDIS_HOST` on the API, and `API_ORIGIN` and `SITE_URL` on the web app.
Keep secrets in the hosting platform's secret store, never in the repository.
# PKP-Job-Consultancy
