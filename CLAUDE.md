# nodejs-crud

Express + MySQL CRUD API with JWT auth. This is the base structure for new Node.js client projects, so changes here affect what gets reused.

## Commands

- Install: `npm install`
- Configure: replace the `Your_...` placeholders in `.env`. The app won't start until `JWT_SECRET` is changed.
- Run: `npm start` (there are no tests or linter)
- Database: import `database backup/champ.sql` (dumped from MariaDB 10.4), then run `npm run hash-passwords` once. Logins fail until the passwords are hashed.
- Docker: `docker compose up -d --build`, then `docker compose exec app npm run hash-passwords` the first time. The dump is imported only when the `db` volume is first created. Compose always connects as `root` with `DBPASSWORD`.

## Structure

- `index.js`: app setup and all routes
- `common/dbcon.js`: the shared `mysql2` connection pool; also loads `.env`
- `common/jwtToken.js`: `signToken(idu)` and the `verifyToken` middleware
- `scripts/hashPasswords.js`: converts plain text admin passwords to bcrypt; safe to rerun

`.env` keys the app reads: `PORT` (default 3000), `DBURL` (the database host, not a URL), `DBUSER`, `DBPASSWORD`, `DBNAME`, `JWT_SECRET`. `MYSQLDB_PORT` and `MYSQLDB_LOCAL_PORT` are only used by `docker-compose.yml`.

`.env` is tracked by git on purpose and holds placeholders only. Never commit real values in it.

## Conventions

- CommonJS modules and callback-style `db.query(sql, [params], cb)`. Always use `?` placeholders.
- Routes are `/api/<verbNoun>`, e.g. `/api/addNews`, with the matching HTTP method. Update and delete take `id` in the JSON body, not the URL.
- Protected routes use `jwt.verifyToken`. The client sends the JWT in a `token` header, not `Authorization: Bearer`.
- Admin passwords are bcrypt hashes (`bcryptjs`). Never store or compare plain text.
- `req.decoded.idu` is the logged-in admin's `idadmin`.
- Write endpoints return `{"Result": true|false, "Msg": "..."}`. Login returns `{"Result": true, "token": "..."}`. `listNews` returns a bare array.
- Errors are sent with HTTP 200, so clients must check `Result`.

Only `admin` and `news` have endpoints. The dump also has `cat`, `home_page`, `msds` and `page`.

## Known issues

Do not copy these into client projects. Fix them here only when asked.

| Issue | Use instead |
| --- | --- |
| Database dump with row data is committed | Commit a schema-only file |
| `verifyToken` failures return HTTP 200 with a string or error object in `Result` | 401 with the standard `Result`/`Msg` shape |
| `listNews` ignores `err`; `deleteNews` reports success when no row matched | Handle `err`; check `affectedRows` |
| No input validation | Validate the body before querying |
| `package-lock.json` is ignored by git | Commit it |
