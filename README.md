# Expense Tracker

Web application for tracking personal expenses by category.
Current state: database and API done (categories, expenses and summary, Express + TypeScript on PostgreSQL); client (React + Vite + TypeScript) can list, filter, create, edit and delete expenses, show the summary, and create and delete categories. It also has loading, error, empty and success states, a search by description, a responsive layout styled with Tailwind CSS, and an accessibility pass. The challenge is complete.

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

### Client

1. Start the database and the server first (see above).
2. `cd client` and `npm install`
3. `npm run dev` starts the Vite dev server at `http://localhost:5173`. In development, Vite proxies `/api` to the Express server on port 3000 (this avoids CORS in dev only).
4. `npm run build` type-checks and builds the client.

## Status

### Done

- Database: `schema.sql` (categories 1:N expenses, `NUMERIC(10,2)` for money, foreign key with `ON DELETE RESTRICT`) and `seed.sql`.
- API: all endpoints below, with validation, parameterised queries and `{ "error": "..." }` responses (400, 404, 409).
- Expenses: list (newest first), filter by category, search by description, create, edit (same modal) and delete with a confirmation dialog.
- Categories: list, create and delete; a category with expenses is refused with a clear message (409).
- Summary: total, number of expenses, and total and count per category, calculated in SQL (`GROUP BY`).
- Validation on the client (on blur and on submit, message under each field) and on the API.
- pt-PT formats: `12,50 €` and `dd/mm/aaaa`.
- States: skeleton while loading, error banner with "Tentar novamente", empty state with "Adicionar a primeira", and a toast after saving or deleting.
- Styling: Tailwind CSS v4, mobile-first, with the summary grid going from 2 to 3 to 6 columns at the `sm` and `lg` breakpoints.
- Accessibility: `header` and `main` landmarks, a label on every field with `aria-invalid` and `aria-describedby` for errors, `role="alert"` and `role="status"` messages, and focus returned to the button that opened a modal when it closes.

## Decisions

- **Money as text:** `NUMERIC` reaches the client as a string (`"12.50"`), so the types use `string` and the client only converts to `Number` to display. The client sends `amount` as a string too, to avoid float surprises.
- **Dates as plain text:** a `pg` type parser keeps `DATE` as `"YYYY-MM-DD"` instead of a JS `Date`, which avoids timezone shifts.
- **Summary in SQL:** `LEFT JOIN` so categories without expenses also show up with a total of 0.
- **Deleting categories:** the foreign key uses `ON DELETE RESTRICT`, so the database itself refuses it and the API turns that into a 409.
- **Errors:** the API answers in English; the client shows its own pt-PT messages and only logs the API message to the console.
- **Client structure:** `fetch` lives in the pages and components (no separate data layer), validation lives in `utils/`, and modals use the native `<dialog>` element (Esc, focus trap and inert background come from the browser).
- **Extra: search by description:** chosen because it is cheap, the wireframe already has the field, and it keeps the filtering in SQL (`ILIKE`, parameterised) instead of in the client. The `%`, `_` and `\` typed by the user are escaped so they match themselves, and the client waits 300 ms after the last key before asking the server.
- **Styling:** Tailwind CSS v4 with utility classes in the JSX and a few shared classes in `@layer components` (only for styles used in 2+ places). The category colour goes in `style` because it comes from the database, and Tailwind only generates classes it sees at build time.
- **Dev proxy:** Vite proxies `/api` to the server, so the client uses relative URLs and there is no CORS setup.

## Open questions

- The challenge's diagram has `description VARCHAR(120)`; the schema and the API use 50. Which one is expected?
- The design shows a monthly summary ("Resumo de novembro 2026"); the summary currently covers all expenses.

## API

All endpoints are under `/api`. Errors are returned as `{ "error": "..." }`.

GET: `/api/categories` - List categories
POST: `/api/categories` - Create a category (`name`, `color`) 
DELETE: `/api/categories/:id` - Delete a category (409 if it has expenses)  
GET: `/api/expenses` - List expenses, newest first. Optional filters, combinable: `?categoryId=` (positive integer) and `?search=` (text in the description, case-insensitive, at most 50 characters); 400 otherwise 
POST: `/api/expenses` - Create an expense 
PUT: `/api/expenses/:id` - Update an expense 
DELETE: `/api/expenses/:id` - Delete an expense 
GET: `/api/summary` - Total spent, number of expenses, and total and count per category (categories without expenses included) 

## References

### PostgreSQL

- [PostgreSQL image (Docker Hub)](https://hub.docker.com/_/postgres)
- [PostgreSQL documentation](https://www.postgresql.org/docs/current/)
- [PostgreSQL: joins (LEFT JOIN)](https://www.postgresql.org/docs/current/queries-table-expressions.html#QUERIES-JOIN)
- [Neon PostgreSQL Tutorial](https://neon.com/postgresql/tutorial)
- [pgAdmin documentation](https://www.pgadmin.org/docs/pgadmin4/latest/)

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
- [Express: req.query](https://expressjs.com/en/5x/api.html#req.query)
- [node-postgres](https://node-postgres.com/)
- [node-postgres: Pool](https://node-postgres.com/apis/pool)
- [node-postgres: queries](https://node-postgres.com/features/queries)
- [node-postgres: types](https://node-postgres.com/features/types)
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

### React and Vite

- [Vite: Getting Started](https://vite.dev/guide/)
- [Vite: server.proxy](https://vite.dev/config/server-options#server-proxy)
- [React: Start a New React Project](https://react.dev/learn/start-a-new-react-project)
- [React: Synchronizing with Effects](https://react.dev/learn/synchronizing-with-effects)

### HTML and Web APIs

- [MDN: dialog element](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/dialog)
- [MDN: HTMLDialogElement.showModal()](https://developer.mozilla.org/en-US/docs/Web/API/HTMLDialogElement/showModal)
- [MDN: input type date](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/input/date)
- [MDN: progress element](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/progress)
- [MDN: Intl.NumberFormat](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/NumberFormat)
- [MDN: ARIA live regions](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Guides/Live_regions)

### Tailwind CSS

- [Tailwind CSS: installing with Vite](https://tailwindcss.com/docs/installation/using-vite)
- [Tailwind CSS: adding custom styles](https://tailwindcss.com/docs/adding-custom-styles)
- [Tailwind CSS: responsive design](https://tailwindcss.com/docs/responsive-design)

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
- [MDN: Using the Fetch API](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch)
- [MDN: String.prototype.trim()](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/trim)
- [Regex library](https://uibakery.io/regex-library)

### HTTP

- [MDN: HTTP response status codes](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status)
- [MDN: HTTP request methods](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Methods)
