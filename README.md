# Expense Tracker

Web application for tracking personal expenses by category.
Current state: database and server setup done (Express + TypeScript, connected to PostgreSQL); `GET /api/categories` and `POST /api/categories` done; remaining API endpoints and frontend still to do.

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
- [PostgreSQÇ error codes](https://www.postgresql.org/docs/current/errcodes-appendix.html)

### Docker

- [Docker Compose documentation](https://docs.docker.com/compose/)
- [Compose file reference: services](https://docs.docker.com/reference/compose-file/services/)
- [Compose file reference: workload spec (ports)](https://docs.docker.com/reference/compose-file/workload-spec/)

### Node.js and Express

- [Express: installing](https://expressjs.com/en/starter/installing.html)
- [Express: Hello world](https://expressjs.com/en/starter/hello-world.html)
- [Express: routing](https://expressjs.com/en/guide/routing.html)
- [Express: Router](https://expressjs.com/en/5x/api.html#router)
- [Express: express.json](https://expressjs.com/en/5x/api.html#express.json)
- [node-postgres](https://node-postgres.com/)
- [node-postgres: Pool](https://node-postgres.com/apis/pool)
- [node-postgres: queries](https://node-postgres.com/features/queries)
- [PostgreSQL: error codes](https://www.postgresql.org/docs/current/errcodes-appendix.html)
- [Express: error handling](https://expressjs.com/en/guide/error-handling.html)
- [Node.js: process.env](https://nodejs.org/api/process.html#processenv)
- [dotenv](https://www.npmjs.com/package/dotenv)

### TypeScript

- [TypeScript: download](https://www.typescriptlang.org/download/)
- [TSConfig reference](https://www.typescriptlang.org/tsconfig/)
- [tsx](https://tsx.is/)
- [tsx: watch mode](https://tsx.is/watch-mode)
- [TSConfig: rewriteRelativeImportExtensions](https://www.typescriptlang.org/tsconfig/#rewriteRelativeImportExtensions)

### npm

- [npm init](https://docs.npmjs.com/cli/commands/npm-init)
- [npm install](https://docs.npmjs.com/cli/commands/npm-install)
- [npm scripts](https://docs.npmjs.com/cli/v10/using-npm/scripts)

### Git

- [Git documentation](https://git-scm.com/docs)

### JavaScript

- [MDN: Regular expressions](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_expressions)
- [MDN: RegExp.prototype.test()](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/RegExp/test)
- [MDN: Regular expressions, assertions](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_expressions/Assertions)
- [MDN: Regular expressions, character classes](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_expressions/Character_classes)
- [MDN: Regular expressions, quantifiers](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_expressions/Quantifiers)
- [MDN: CSS hex-color](https://developer.mozilla.org/en-US/docs/Web/CSS/hex-color)
- [MDN: String.prototype.trim()](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/trim)
- [Regex library](https://uibakery.io/regex-library)

### HTTP

- [MDN: HTTP response status codes](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status)
- [MDN: HTTP request methods](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Methods)
