# Expense Tracker

Web application for tracking personal expenses by category.
Current state: database and server setup done (Express + TypeScript, connected to PostgreSQL); API endpoints and frontend still to do.

## How to run

### Database

1. Have Docker Desktop open.
2. At the project root: `docker compose up -d`
3. The DB is available at `localhost:5433` (user `postgres`).
4. Run `db/schema.sql` and then `db/seed.sql` on the DB (for now manually, via pgAdmin).

### Server

1. `cd server` and `npm install`
2. Copy `server/.env.example` to `server/.env` and fill in the values (host `localhost`, port `5433`, user and password from `docker-compose.yml`).
3. `npm run dev` starts the server with `tsx watch` (restarts on save).
4. Check it works: `http://localhost:3000/health` should return `{"status":"ok","db":"up"}`.

## References

### PostgreSQL

- [PostgreSQL image (Docker Hub)](https://hub.docker.com/_/postgres)
- [PostgreSQL documentation](https://www.postgresql.org/docs/current/)
- [Neon PostgreSQL Tutorial](https://neon.com/postgresql/tutorial)
- [pgAdmin documentation](https://www.pgadmin.org/docs/pgadmin4/latest/)

### Docker

- [Docker Compose documentation](https://docs.docker.com/compose/)
- [Compose file reference: services](https://docs.docker.com/reference/compose-file/services/)
- [Compose file reference: workload spec (ports)](https://docs.docker.com/reference/compose-file/workload-spec/)

### Node.js and Express

- [Express: installing](https://expressjs.com/en/starter/installing.html)
- [Express: Hello world](https://expressjs.com/en/starter/hello-world.html)
- [node-postgres](https://node-postgres.com/)
- [node-postgres: Pool](https://node-postgres.com/apis/pool)
- [node-postgres: queries](https://node-postgres.com/features/queries)
- [Express: error handling](https://expressjs.com/en/guide/error-handling.html)
- [Node.js: process.env](https://nodejs.org/api/process.html#processenv)
- [dotenv](https://www.npmjs.com/package/dotenv)

### TypeScript

- [TypeScript: download](https://www.typescriptlang.org/download/)
- [TSConfig reference](https://www.typescriptlang.org/tsconfig/)
- [tsx](https://tsx.is/)
- [tsx: watch mode](https://tsx.is/watch-mode)

### npm

- [npm init](https://docs.npmjs.com/cli/commands/npm-init)
- [npm install](https://docs.npmjs.com/cli/commands/npm-install)
- [npm scripts](https://docs.npmjs.com/cli/v10/using-npm/scripts)

### Git

- [Git documentation](https://git-scm.com/docs)
