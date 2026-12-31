# APIShield backend

Built in the same style as your `prac` project: Express, MySQL, and routes → controllers → models.

## 1. Run it

You need Node.js 22 or newer, and MySQL running.

1. Open this folder in VS Code.
2. Open `.env` and put your MySQL password in `DB_PASSWORD`. Keep the quotes.
3. Run these in the terminal:

```
npm install
npm run setup
npm run dev
```

You should see `Server running on port 3000`.

4. Open a **second** terminal and start the practice API:

```
npm run demo
```

5. Open `test.http` and click **Send Request** above each one, from top to bottom.
   (This needs the "REST Client" extension in VS Code. It remembers your login by itself.)

| Command | What it does |
|---|---|
| `npm run setup` | Creates the database and tables. Run once. |
| `npm run dev` | Starts the server. Restarts when you save a file. |
| `npm run demo` | Starts 4 fake APIs on port 4000 to test with |

## 2. What you know, and what is new

| Already in your `prac` project | New here | File to read |
|---|---|---|
| Routes, controllers, models | **Middleware**: code that runs before the controller | `src/middleware/requireLogin.js` |
| `db.query()` with `?` | **JOIN**: reading two tables together | `src/models/endpointModel.js` |
| `createUser(email, password)` | **Hashing**: never save the real password | `src/controllers/authController.js` |
| `req.params` | **Session**: remembers who is logged in | `src/app.js` |
| Replying to requests | **fetch**: our server calls another API | `src/services/checkService.js` |
| `.env` | **SSRF check**: blocks private addresses | `src/services/urlService.js` |

A **service** is where the main work happens when it is too big for a controller.

## 3. Read the code in this order

1. `src/server.js` and `src/app.js`: how the app starts
2. `src/routes/authRoutes.js`: which URL goes to which function
3. `src/controllers/authController.js`: signup and login
4. `src/middleware/requireLogin.js`: only 10 lines, but very important
5. `src/controllers/endpointController.js`: the same pattern as your `userController`
6. `src/services/checkService.js`: the main feature. Start at `runCheck()` at the bottom.

## 4. What happens when you click "Run check"

```
POST /api/endpoints/1/checks
   → endpointRoutes.js      finds the matching route
   → requireLogin.js        are you logged in?          no → 401
   → checkController.js     is this endpoint yours?     no → 404
   → checkService.js        calls the API, measures time, checks headers
   → checkModel.js          saves the result in MySQL
   → JSON reply
```

| Status | Meaning |
|---|---|
| `UP` | Expected status code, and fast enough |
| `DEGRADED` | Expected status code, but slower than your limit |
| `DOWN` | Wrong status code, or no response |

## 5. All 19 APIs

Everything except health, signup, login, google and logout needs login.

| Method | Path | What it does |
|---|---|---|
| GET | `/api/health` | Is the server awake? |
| POST | `/api/auth/signup` | Create an account |
| POST | `/api/auth/login` | Log in |
| POST | `/api/auth/google` | Log in with Google |
| POST | `/api/auth/logout` | Log out |
| GET | `/api/auth/me` | Who am I? |
| GET | `/api/workspaces` | My workspaces |
| POST | `/api/workspaces` | Create a workspace |
| GET | `/api/workspaces/:wid/endpoints` | All endpoints |
| POST | `/api/workspaces/:wid/endpoints` | Register an endpoint |
| GET | `/api/workspaces/:wid/summary` | Dashboard numbers (last 24 hours) |
| GET | `/api/workspaces/:wid/trends` | Dashboard graphs (one point per minute) |
| GET | `/api/workspaces/:wid/security` | Security screen |
| GET | `/api/workspaces/:wid/alerts` | Alerts. Add `?state=open` or `?state=resolved` |
| GET | `/api/endpoints/:id` | One endpoint with its security results |
| PATCH | `/api/endpoints/:id` | Change the name or slow limit |
| DELETE | `/api/endpoints/:id` | Delete an endpoint |
| POST | `/api/endpoints/:id/checks` | Run a check |
| GET | `/api/endpoints/:id/checks` | Check history. Add `?limit=20` |

Every reply looks like the ones in your `prac` project:

```
{ "success": true, "message": "...", "data": ... }
{ "success": false, "message": "What went wrong" }
```

Delete and logout reply with `204`, which has no body.

## 6. If something goes wrong

| You see | Do this |
|---|---|
| `Access denied for user` | The MySQL password in `.env` is wrong |
| `ECONNREFUSED` | MySQL is not running. Start it. |
| `Unknown database` | Run `npm run setup` |
| `EADDRINUSE` | Port 3000 is already used. Close the other terminal, or change `PORT`. |
| `Please log in first` | Run the login request in `test.http` |
| `Could not connect to this URL` | Start the demo API with `npm run demo` |
| `Too many tries` | Restart the server, or wait 15 minutes |

The demo APIs always fail the HTTPS and Strict-Transport-Security checks on your laptop,
because `localhost` uses `http`. That is correct. They can pass once they are online.

## 7. Connect your React app

Put this in `vite.config.js`. The login cookie then works without any CORS setup.

```js
server: {
    proxy: { "/api": "http://localhost:3000" }
}
```

In React, call `fetch("/api/auth/me")`, not `fetch("http://localhost:3000/api/auth/me")`.

## 8. Turn on Google login

1. In Google Cloud Console, create an OAuth client ID of type "Web application".
2. Under "Authorized JavaScript origins", add `http://localhost` and `http://localhost:5173`.
3. Paste the client ID into `GOOGLE_CLIENT_ID` in `.env` and restart the server.
4. In React, use the `@react-oauth/google` package. Its button gives you a `credential`.
   Send it to `POST /api/auth/google`.

## 9. Before you put it online

- Set `ALLOW_LOCAL_URLS=false`. This is very important.
- Set `SESSION_SECRET` to a new long random text.
- Set `NODE_ENV=production`, so the login cookie is sent only over HTTPS.
- Never upload `.env` to GitHub. The `.gitignore` file already blocks it.

APIShield gives basic diagnostics. It is not a full security audit.
