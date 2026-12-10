# Lifeguard

Discord.js moderation bot with PostgreSQL persistence, Redis-backed shared command cooldowns, and JSONL error reporting.

## Run with Docker Compose

1. Copy `.env.example` to `.env`.
2. Set `CLIENT_TOKEN`, `CLIENT_ID`, and a long random `POSTGRES_PASSWORD` in `.env`.
3. Start the stack with `docker compose up -d --build`.
4. Follow startup with `docker compose logs -f bot`.

Compose starts PostgreSQL and Redis, waits for their health checks, creates the required PostgreSQL tables/indexes, then starts the bot. PostgreSQL and Redis data persist in named Docker volumes. Error records persist in `./logs/errors.jsonl`.

## Commands

- `>reportbug <error ID> <details>` — any user can submit a report against an error ID shown by the bot.
- `>buglookup <error ID>` — staff-only lookup of the error details and reports.

An error ID is a UUID. Each JSONL record is one valid JSON object. The file contains error records and linked bug-report records. Treat it as sensitive operational data; it can contain stack traces and command context.

## Storage and cooldowns

- Manual and automod infractions are stored in separate PostgreSQL tables.
- `warn`, `mute`, and `ban` actions write a record to `moderation_audit` after the Discord moderation action succeeds.
- Redis stores per-user/per-command cooldown keys with expiration, so cooldown state is shared across bot replicas.

## Local development

For running outside Compose, set `DATABASE_URL` and `REDIS_URL` in `.env` to reachable PostgreSQL and Redis instances, then run `npm install && npm start`.
